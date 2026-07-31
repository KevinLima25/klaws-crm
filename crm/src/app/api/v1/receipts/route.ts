import { createClient } from "@/lib/supabase/server"
import { extractReconciliationActorContext } from "@/modules/reconciliation/application/auth"
import { apiOk, apiError } from "@/modules/reconciliation/api/http"
import { createReceiptSchema } from "@/modules/reconciliation/schemas"
import { assertValidReceiptType } from "@/modules/reconciliation/domain/rules"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = createReceiptSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    await extractReconciliationActorContext(supabase)
    assertValidReceiptType(parsed.data.receiptType)

    const { data, error } = await supabase
      .from("payment_receipts")
      .insert({
        document_id: parsed.data.documentId,
        receipt_type: parsed.data.receiptType,
        amount: parsed.data.amount ?? null,
        occurred_at: parsed.data.occurredAt ?? null,
        payer_name: parsed.data.payerName ?? null,
        beneficiary_name: parsed.data.beneficiaryName ?? null,
        beneficiary_document: parsed.data.beneficiaryDocument ?? null,
      })
      .select("id")
      .single()

    if (error) throw error

    return apiOk({ id: data.id as string }, 201)
  } catch (err: unknown) {
    return apiError("RECEIPT_CREATE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    await extractReconciliationActorContext(supabase)

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    let query = supabase
      .from("payment_receipts")
      .select("*")
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query
    if (error) throw error

    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("RECEIPTS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
