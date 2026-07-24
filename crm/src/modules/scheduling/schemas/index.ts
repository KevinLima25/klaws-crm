import { z } from "zod";

export const createAppointmentSchema = z.object({
  customerId: z.string().uuid().optional(),
  appointmentTypeId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  notes: z.string().trim().max(2000).optional(),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().trim().min(1).max(500),
});
