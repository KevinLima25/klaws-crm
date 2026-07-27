import type {
  EffectivePermissionService,
  EmployeeRepository,
  EmployeeSearchInput,
} from "./contracts";

export class SearchEmployees {
  constructor(private readonly repository: EmployeeRepository) {}
  execute(input: EmployeeSearchInput) {
    return this.repository.search(input);
  }
}

export class RevokeEmployeeSession {
  constructor(
    private readonly repository: EmployeeRepository,
    private readonly permissions: EffectivePermissionService,
  ) {}

  async execute(input: {
    actorEmployeeId: string;
    employeeId: string;
    sessionId: string;
    reason: string;
  }) {
    const allowed = await this.permissions.hasPermission({
      employeeId: input.actorEmployeeId,
      permissionCode: "security.session.revoke",
    });

    if (!allowed) throw new Error("EMPLOYEE_ACCESS_DENIED");

    return this.repository.revokeSession({
      employeeId: input.employeeId,
      sessionId: input.sessionId,
      reason: input.reason,
      actorEmployeeId: input.actorEmployeeId,
    });
  }
}
