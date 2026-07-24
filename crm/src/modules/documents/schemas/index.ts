import { z } from "zod";

export const sha256Schema = z.string().regex(/^[a-f0-9]{64}$/, "SHA-256 deve possuir 64 caracteres hexadecimais.");

export const createDocumentSchema = z.object({
  folderId: z.string().uuid().optional(),
  documentType: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(500),
  classification: z.string().trim().max(100).optional(),
  sourceSystem: z.string().trim().min(1).default("klaws"),
});

export const createDocumentVersionSchema = z.object({
  documentId: z.string().uuid(),
  fileName: z.string().trim().min(1).max(500),
  mimeType: z.string().trim().min(1).max(255),
  sizeBytes: z.number().int().nonnegative(),
  sha256: sha256Schema,
  origin: z.string().trim().min(1),
  reason: z.string().trim().max(1000).optional(),
});

export const linkDocumentSchema = z.object({
  documentId: z.string().uuid(),
  entityType: z.string().trim().min(1).max(100),
  entityId: z.string().uuid(),
  linkType: z.string().trim().min(1).default("attachment"),
});

export const createDocumentShareSchema = z.object({
  documentId: z.string().uuid(),
  shareType: z.string().trim().min(1),
  expiresAt: z.string().datetime(),
});
