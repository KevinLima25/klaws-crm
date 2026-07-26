import { z } from "zod";

export const inboundCommunicationEventSchema = z.object({
  eventId: z.string().min(1),
  channel: z.literal("whatsapp"),
  contact: z.object({
    externalId: z.string().min(1),
    phone: z.string().optional(),
    displayName: z.string().optional(),
  }),
  message: z.object({
    providerMessageId: z.string().min(1),
    type: z.enum([
      "text",
      "image",
      "document",
      "audio",
      "video",
      "location",
      "system",
      "template",
    ]),
    text: z.string().optional(),
    timestamp: z.string().datetime(),
    providerPayload: z.unknown().optional(),
  }),
});

export const assignConversationSchema = z.object({
  employeeId: z.string().uuid(),
  idempotencyKey: z.string().min(8),
});

export const sendMessageSchema = z.object({
  idempotencyKey: z.string().min(8),
  type: z.enum(["text", "image", "document", "audio", "video", "location", "template"]),
  text: z.string().optional(),
  documentId: z.string().uuid().optional(),
}).superRefine((value, ctx) => {
  if (value.type === "text" && !value.text?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["text"],
      message: "Texto obrigatório para mensagem do tipo text.",
    });
  }
});

export const transferConversationSchema = z.object({
  destinationQueueId: z.string().uuid(),
  reason: z.string().trim().min(3),
  idempotencyKey: z.string().min(8),
});

export const closeConversationSchema = z.object({
  reason: z.string().trim().min(3),
  classification: z.string().trim().min(2),
  note: z.string().trim().optional(),
  idempotencyKey: z.string().min(8),
});
