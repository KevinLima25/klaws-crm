export const receiptTypes = ["pix", "ted", "doc", "boleto", "outros"] as const;
export type ReceiptType = (typeof receiptTypes)[number];

export const receiptStatuses = [
  "received", "processing", "processed", "failed", "duplicate", "pending_review",
] as const;
export type ReceiptStatus = (typeof receiptStatuses)[number];

export const matchStatuses = [
  "exact", "probable", "divergent", "no_match", "pending_review",
] as const;
export type MatchStatus = (typeof matchStatuses)[number];

export const runStatuses = ["queued", "running", "completed", "failed"] as const;
export type RunStatus = (typeof runStatuses)[number];

export interface PaymentReceipt {
  id: string;
  documentId: string;
  receiptType: ReceiptType;
  status: ReceiptStatus;
  amount: number | null;
  occurredAt: string | null;
  payerName: string | null;
  beneficiaryName: string | null;
  beneficiaryDocument: string | null;
  confidence: number | null;
  duplicateOfReceiptId: string | null;
}

export interface BankTransaction {
  id: string;
  externalId: string | null;
  occurredAt: string;
  amount: number;
  description: string | null;
  counterpartyDocument: string | null;
  sourceFileDocumentId: string | null;
}

export interface ReconciliationMatch {
  id: string;
  runId: string;
  receiptId: string | null;
  bankTransactionId: string | null;
  enrollment: string | null;
  status: MatchStatus;
  score: number;
  reason: Record<string, unknown>;
}
