export const customerStatuses = [
  "active","inactive","blocked","cancelled","pending_review","archived",
] as const;

export type CustomerStatus = (typeof customerStatuses)[number];

export interface CustomerSummary {
  id: string;
  fullName: string;
  socialName: string | null;
  maskedCpf: string | null;
  status: CustomerStatus;
  primaryEnrollment: string | null;
  primaryPhone: string | null;
}
