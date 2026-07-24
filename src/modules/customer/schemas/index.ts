import { z } from "zod";

const digitsOnly = (value: string) => value.replace(/\D/g, "");

export const cpfSchema = z.string()
  .transform(digitsOnly)
  .refine((value) => value.length === 11, "CPF deve possuir 11 dígitos.");

export const enrollmentNumberSchema = z.string().trim().min(1).max(64)
  .regex(/^[A-Za-z0-9._/-]+$/, "Matrícula contém caracteres inválidos.");

export const createCustomerSchema = z.object({
  fullName: z.string().trim().min(3).max(200),
  socialName: z.string().trim().max(200).optional(),
  cpf: cpfSchema.optional(),
  birthDate: z.string().date().optional(),
  sourceSystem: z.string().trim().min(1).default("klaws"),
});
