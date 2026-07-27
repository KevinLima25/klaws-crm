import type { EffectivePermissionService } from "../application/contracts";

export class EmployeeCommunicationPolicy {
  constructor(private readonly permissions: EffectivePermissionService) {}

  mayAssignConversation(employeeId: string, departmentId: string) {
    return this.permissions.hasPermission({
      employeeId,
      permissionCode: "communication.conversation.assign",
      departmentId,
    });
  }

  mayTransferConversation(employeeId: string, departmentId: string) {
    return this.permissions.hasPermission({
      employeeId,
      permissionCode: "communication.conversation.transfer",
      departmentId,
    });
  }

  mayCloseConversation(employeeId: string, departmentId: string) {
    return this.permissions.hasPermission({
      employeeId,
      permissionCode: "communication.conversation.close",
      departmentId,
    });
  }
}
