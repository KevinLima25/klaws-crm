import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  ReceiptRepository,
  BankTransactionRepository,
  ReconciliationRunRepository,
  MatchRepository,
} from "../application/contracts"

export class SupabaseReceiptRepository implements ReceiptRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create(input: {
    documentId: string; receiptType: string; amount?: number; occurredAt?: string
    payerName?: string; beneficiaryName?: string; beneficiaryDocument?: string
  }) {
    const { data, error } = await this.db
      .from("payment_receipts")
      .insert({
        document_id: input.documentId,
        receipt_type: input.receiptType,
        amount: input.amount ?? null,
        occurred_at: input.occurredAt ?? null,
        payer_name: input.payerName ?? null,
        beneficiary_name: input.beneficiaryName ?? null,
        beneficiary_document: input.beneficiaryDocument ?? null,
      })
      .select("id").single()
    if (error) throw error
    return { id: data.id as string }
  }

  async getById(id: string) {
    const { data, error } = await this.db.from("payment_receipts").select("*").eq("id", id).single()
    if (error) { if (error.code === "PGRST116") return null; throw error }
    return data
  }

  async listPending() {
    const { data, error } = await this.db.from("payment_receipts").select("*").in("status", ["received", "processing"])
    if (error) throw error
    return data ?? []
  }

  async markDuplicate(id: string, duplicateOfId: string) {
    const { error } = await this.db.from("payment_receipts").update({ status: "duplicate", duplicate_of_receipt_id: duplicateOfId }).eq("id", id)
    if (error) throw error
  }

  async updateStatus(id: string, status: string) {
    const { error } = await this.db.from("payment_receipts").update({ status }).eq("id", id)
    if (error) throw error
  }
}

export class SupabaseBankTransactionRepository implements BankTransactionRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create(input: { externalId?: string; occurredAt: string; amount: number; description?: string; counterpartyDocument?: string }) {
    const { data, error } = await this.db.from("bank_transactions").insert({
      external_id: input.externalId ?? null, occurred_at: input.occurredAt,
      amount: input.amount, description: input.description ?? null,
      counterparty_document: input.counterpartyDocument ?? null,
    }).select("id").single()
    if (error) throw error
    return { id: data.id as string }
  }

  async getById(id: string) {
    const { data, error } = await this.db.from("bank_transactions").select("*").eq("id", id).single()
    if (error) { if (error.code === "PGRST116") return null; throw error }
    return data
  }

  async listUnmatched() {
    const { data, error } = await this.db.from("bank_transactions").select("*")
    if (error) throw error
    return data ?? []
  }
}

export class SupabaseReconciliationRunRepository implements ReconciliationRunRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create(input: { createdByEmployeeId?: string }) {
    const { data, error } = await this.db.from("reconciliation_runs").insert({
      created_by_employee_id: input.createdByEmployeeId ?? null,
    }).select("id").single()
    if (error) throw error
    return { id: data.id as string }
  }

  async updateStatus(id: string, status: string) {
    const { error } = await this.db.from("reconciliation_runs").update({ status }).eq("id", id)
    if (error) throw error
  }

  async getById(id: string) {
    const { data, error } = await this.db.from("reconciliation_runs").select("*").eq("id", id).single()
    if (error) { if (error.code === "PGRST116") return null; throw error }
    return data
  }
}

export class SupabaseMatchRepository implements MatchRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create(input: { runId: string; receiptId?: string; bankTransactionId?: string; enrollment?: string; status: string; score: number; reason: Record<string, unknown> }) {
    const { data, error } = await this.db.from("reconciliation_matches").insert({
      run_id: input.runId, receipt_id: input.receiptId ?? null,
      bank_transaction_id: input.bankTransactionId ?? null,
      enrollment: input.enrollment ?? null, status: input.status,
      score: input.score, reason: input.reason,
    }).select("id").single()
    if (error) throw error
    return { id: data.id as string }
  }

  async findByRunId(runId: string) {
    const { data, error } = await this.db.from("reconciliation_matches").select("*").eq("run_id", runId)
    if (error) throw error
    return data ?? []
  }

  async updateStatus(id: string, status: string) {
    const { error } = await this.db.from("reconciliation_matches").update({ status }).eq("id", id)
    if (error) throw error
  }
}
