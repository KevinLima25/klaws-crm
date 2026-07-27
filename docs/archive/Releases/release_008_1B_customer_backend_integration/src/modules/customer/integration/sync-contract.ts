import { z } from "zod";

export const customerSyncPayloadSchema = z.object({
  sourceSystem: z.string().trim().min(1),
  externalId: z.string().trim().min(1),
  idempotencyKey: z.string().trim().min(8),
  enrollment: z.object({
    enrollmentNumber: z.string().trim().min(1),
    status: z.string().trim().min(1),
  }),
  customer: z.object({
    fullName: z.string().trim().min(3),
    cpf: z.string().optional(),
    birthDate: z.string().date().optional(),
  }),
  contacts: z.array(z.object({
    type: z.enum(["phone", "whatsapp", "email"]),
    value: z.string().trim().min(3),
  })).default([]),
  dependents: z.array(z.object({
    fullName: z.string().trim().min(3),
    cpf: z.string().optional(),
    birthDate: z.string().date().optional(),
    relationshipType: z.string().trim().min(2),
  })).default([]),
  payloadHash: z.string().optional(),
});

export type CustomerSyncPayload = z.infer<typeof customerSyncPayloadSchema>;
