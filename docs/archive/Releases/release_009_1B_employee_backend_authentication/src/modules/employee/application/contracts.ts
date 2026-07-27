import type { EmployeeSummary } from "../types";

export interface EmployeeSearchInput {
  enrollment?: string;
  email?: string;
  name?: string;
  status?: string;
  departmentId?: string;
  roleId?: string;
  limit?: number;
  offset?: number;
}

export interface EmployeeRepository {
  search(input: EmployeeSearchInput): Promise<EmployeeSummary[]>;
  getById(id: string): Promise<unknown | null>;
  create(input: {
    internalEnrollment: string;
    fullName: string;
    cpf?: string;
    corporateEmail: string;
    phone?: string;
    hiredAt?: string;
  }): Promise<{ employeeId: string }>;
  createAssignment(input: {
    employeeId: string;
    roleId: string;
    departmentId: string;
    unitId: string;
    supervisorEmployeeId?: string;
    reason?: string;
    actorEmployeeId: string;
  }): Promise<{ assignmentId: string }>;
  revokeSession(input: {
    employeeId: string;
    sessionId: string;
    reason: string;
    actorEmployeeId: string;
  }): Promise<void>;
}

export interface EffectivePermissionService {
  hasPermission(input: {
    employeeId: string;
    permissionCode: string;
    departmentId?: string;
    unitId?: string;
  }): Promise<boolean>;
}

export interface EmployeeAuthService {
  linkAuthUser(input: {
    employeeId: string;
    authUserId: string;
    mfaRequired: boolean;
  }): Promise<void>;
  disableAccess(input: {
    employeeId: string;
    reason: string;
    actorEmployeeId: string;
  }): Promise<void>;
}
