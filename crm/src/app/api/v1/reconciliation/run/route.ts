import { createClient } from "@/lib/supabase/server"
import { extractReconciliationActorContext } from "@/modules/reconciliation/application/auth"
import { apiOk, apiError } from "@/modules/reconciliation/api/http"
import { runReconciliationSchema } from "@/modules/reconciliation/schemas"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = runReconciliationSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractReconciliationActorContext(supabase)

    const { data: run, error: runError } = await supabase
      .from("reconciliation_runs")
      .insert({
        status: "running",
        started_at: new Date().toISOString(),
        created_by_employee_id: actor.employeeId,
      })
      .select("id")
      .single()

    if (runError) throw runError

    const runId = run.id as string

    let receiptQuery = supabase
      .from("payment_receipts")
      .select("*, bank_transactions(*)")
      .eq("status", "received")

    if (parsed.data.receiptIds && parsed.data.receiptIds.length > 0) {
      receiptQuery = receiptQuery.in("id", parsed.data.receiptIds)
    }

    const { data: receipts, error: receiptsError } = await receiptQuery
    if (receiptsError) throw receiptsError

    const { data: transactions, error: txError } = await supabase
      .from("bank_transactions")
      .select("*")

    if (txError) throw txError

    const matches: Array<{
      run_id: string;
      receipt_id: string;
      bank_transaction_id: string | null;
      status: string;
      score: number;
      reason: Record<string, unknown>;
    }> = []

    const now = new Date().toISOString()

    for (const receipt of (receipts ?? [])) {
      let bestScore = 0
      let bestTx: Record<string, unknown> | null = null
      let reasons: Record<string, unknown> = {}

      for (const tx of (transactions ?? [])) {
        const amountMatch = Math.abs(Number(receipt.amount) - Number(tx.amount)) < 0.01
        const timeMatch = receipt.occurred_at &&
          Math.abs(new Date(receipt.occurred_at).getTime() - new Date(tx.occurred_at).getTime()) < 86400000
        const beneficiaryMatch = receipt.beneficiary_document &&
          tx.counterparty_document &&
          receipt.beneficiary_document === tx.counterparty_document

        const s = (amountMatch ? 35 : 0)
                + (timeMatch ? 20 : 0)
                + (beneficiaryMatch ? 25 : 0)

        if (s > bestScore) {
          bestScore = s
          bestTx = tx
          reasons = {
            amount_match: amountMatch,
            time_match: timeMatch,
            beneficiary_match: beneficiaryMatch,
          }
        }
      }

      const matchStatus = bestScore >= 90 ? "exact"
                        : bestScore >= 50 ? "probable"
                        : "no_match"

      matches.push({
        run_id: runId,
        receipt_id: receipt.id,
        bank_transaction_id: bestTx?.id as string ?? null,
        status: matchStatus,
        score: bestScore,
        reason: reasons,
      })

      await supabase
        .from("payment_receipts")
        .update({ status: matchStatus === "exact" ? "processed" : "pending_review" })
        .eq("id", receipt.id)
    }

    if (matches.length > 0) {
      const { error: matchError } = await supabase
        .from("reconciliation_matches")
        .insert(matches)

      if (matchError) throw matchError
    }

    await supabase
      .from("reconciliation_runs")
      .update({
        status: "completed",
        completed_at: now,
      })
      .eq("id", runId)

    return apiOk({
      runId,
      totalReceipts: (receipts ?? []).length,
      totalMatches: matches.length,
    })
  } catch (err: unknown) {
    return apiError("RECONCILIATION_RUN_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
