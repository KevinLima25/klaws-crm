import { z } from "zod";

export const createReceiptSchema = z.object({
  documentId: z.string().uuid(),
  receiptType: z.enum(["pix", "ted", "doc", "boleto", "outros"]),
  amount: z.number().positive().optional(),
  occurredAt: z.string().datetime().optional(),
  payerName: z.string().trim().max(200).optional(),
  beneficiaryName: z.string().trim().max(200).optional(),
  beneficiaryDocument: z.string().trim().max(20).optional(),
});

export const runReconciliationSchema = z.object({
  receiptIds: z.array(z.string().uuid()).optional(),
  bankTransactionIds: z.array(z.string().uuid()).optional(),
});

export const reviewMatchSchema = z.object({
  status: z.enum(["exact", "probable", "divergent", "no_match"]),
  notes: z.string().trim().max(2000).optional(),
});
