export interface ReceiptRepository {
  create(input: {
    documentId: string;
    receiptType: string;
    amount?: number;
    occurredAt?: string;
    payerName?: string;
    beneficiaryName?: string;
    beneficiaryDocument?: string;
  }): Promise<{ id: string }>;

  getById(id: string): Promise<unknown | null>;

  listPending(): Promise<unknown[]>;

  markDuplicate(id: string, duplicateOfId: string): Promise<void>;

  updateStatus(id: string, status: string): Promise<void>;
}

export interface BankTransactionRepository {
  create(input: {
    externalId?: string;
    occurredAt: string;
    amount: number;
    description?: string;
    counterpartyDocument?: string;
  }): Promise<{ id: string }>;

  getById(id: string): Promise<unknown | null>;

  listUnmatched(): Promise<unknown[]>;
}

export interface ReconciliationRunRepository {
  create(input: {
    createdByEmployeeId?: string;
  }): Promise<{ id: string }>;

  updateStatus(id: string, status: string): Promise<void>;

  getById(id: string): Promise<unknown | null>;
}

export interface MatchRepository {
  create(input: {
    runId: string;
    receiptId?: string;
    bankTransactionId?: string;
    enrollment?: string;
    status: string;
    score: number;
    reason: Record<string, unknown>;
  }): Promise<{ id: string }>;

  findByRunId(runId: string): Promise<unknown[]>;

  updateStatus(id: string, status: string, notes?: string): Promise<void>;
}
