import { z } from "zod";

export const refreshAnalyticsSchema = z.object({
  metricCodes: z.array(z.string()).optional(),
  period: z.enum(["today", "week", "month"]).optional(),
});

export const metricsQuerySchema = z.object({
  codes: z.string().optional(),
  scopeType: z.enum(["global", "employee", "department", "period"]).optional(),
  scopeId: z.string().uuid().optional(),
  period: z.enum(["today", "week", "month"]).optional(),
});

export const rankingsQuerySchema = z.object({
  code: z.string().optional(),
  period: z.enum(["today", "week", "month"]).optional(),
});
