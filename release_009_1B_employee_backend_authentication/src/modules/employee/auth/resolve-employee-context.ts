export interface EmployeeContext {
  authUserId: string;
  employeeId: string;
  roleId: string;
  departmentId: string;
  unitId: string;
  isTechnicalRole: boolean;
}

export async function resolveEmployeeContext(): Promise<EmployeeContext> {
  // 1. obter usuário autenticado;
  // 2. resolver employee_auth_links;
  // 3. validar funcionário ativo;
  // 4. validar access_status;
  // 5. carregar assignment ativo;
  // 6. validar sessão e MFA.
  throw new Error("NOT_IMPLEMENTED");
}
