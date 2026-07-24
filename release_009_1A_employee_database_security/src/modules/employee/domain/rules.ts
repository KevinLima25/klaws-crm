export const normalizeEnrollment = (value: string) => value.trim().toUpperCase();

export function assertInternalEnrollmentImmutable(currentValue: string, nextValue: string) {
  if (normalizeEnrollment(currentValue) !== normalizeEnrollment(nextValue)) {
    throw new Error("INTERNAL_ENROLLMENT_IMMUTABLE");
  }
}

export function assertSupervisorIsValid(employeeId: string, supervisorId?: string | null) {
  if (supervisorId && employeeId === supervisorId) {
    throw new Error("EMPLOYEE_CANNOT_SUPERVISE_SELF");
  }
}
