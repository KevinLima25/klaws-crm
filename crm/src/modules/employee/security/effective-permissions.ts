import type { SupabaseClient } from "@supabase/supabase-js"
import type { EffectivePermissionService } from "../application/contracts"

export class SupabaseEffectivePermissionService implements EffectivePermissionService {
  constructor(private readonly db: SupabaseClient) {}

  async hasPermission(input: {
    employeeId: string
    permissionCode: string
    departmentId?: string
    unitId?: string
  }): Promise<boolean> {
    const { data: assignment } = await this.db
      .from("employee_assignments")
      .select(`
        role_id, department_id, unit_id,
        role:roles!inner(is_technical, is_active),
        employee:employees!inner(status)
      `)
      .eq("employee_id", input.employeeId)
      .is("ended_at", null)
      .maybeSingle()
      .returns<{
        role_id: string
        department_id: string
        unit_id: string
        role: { is_technical: boolean; is_active: boolean }
        employee: { status: string }
      }>()

    if (!assignment) return false
    if (assignment.employee.status !== "active") return false
    if (!assignment.role.is_active) return false

    if (assignment.role.is_technical) {
      const techPermissions = ["security.audit.view", "security.session.revoke"]
      if (!techPermissions.includes(input.permissionCode)) return false
    }

    if (input.departmentId && assignment.department_id !== input.departmentId) return false
    if (input.unitId && assignment.unit_id !== input.unitId) return false

    const { data } = await this.db
      .from("role_permissions")
      .select("permission:permissions(code)")
      .eq("role_id", assignment.role_id)

    if (!data) return false
    return data.some((rp: Record<string, unknown>) => (rp.permission as Record<string, unknown>)?.code === input.permissionCode)
  }
}
