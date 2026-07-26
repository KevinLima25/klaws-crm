import type { CustomerStatus } from "../types";

const statusTransitions: Record<CustomerStatus, readonly CustomerStatus[]> = {
  active: ["inactive","blocked","cancelled","pending_review","archived"],
  inactive: ["active","blocked","cancelled","pending_review","archived"],
  blocked: ["active","inactive","cancelled","pending_review","archived"],
  cancelled: ["pending_review","archived"],
  pending_review: ["active","inactive","blocked","cancelled","archived"],
  archived: [],
};

export const normalizeCpf = (value: string) => value.replace(/\D/g, "");
export const normalizePhone = (value: string) => value.replace(/\D/g, "");
export const normalizeEnrollment = (value: string) => value.trim().toUpperCase();

export function assertEnrollmentImmutable(currentValue: string, nextValue: string) {
  if (normalizeEnrollment(currentValue) !== normalizeEnrollment(nextValue)) {
    throw new Error("ENROLLMENT_IMMUTABLE");
  }
}

export function assertCustomerStatusTransition(
  current: CustomerStatus,
  next: CustomerStatus,
) {
  if (!statusTransitions[current].includes(next)) {
    throw new Error(`INVALID_STATUS_TRANSITION:${current}->${next}`);
  }
}

export function maskCpf(value: string) {
  const cpf = normalizeCpf(value);
  if (cpf.length !== 11) return "***";
  return `${cpf.slice(0, 3)}.***.***-${cpf.slice(-2)}`;
}
