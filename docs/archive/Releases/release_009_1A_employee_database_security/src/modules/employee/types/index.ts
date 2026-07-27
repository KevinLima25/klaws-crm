export const employeeStatuses = [
  "active","inactive","suspended","terminated","archived",
] as const;

export type EmployeeStatus = (typeof employeeStatuses)[number];

export interface EmployeeSummary {
  id: string;
  internalEnrollment: string;
  fullName: string;
  maskedCpf: string | null;
  corporateEmail: string;
  status: EmployeeStatus;
  roleName: string | null;
  departmentName: string | null;
}
