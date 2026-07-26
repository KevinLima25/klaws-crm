import type { SupabaseClient } from "@supabase/supabase-js"

export interface EmployeeContext {
  authUserId: string
  employeeId: string
  roleId: string
  departmentId: string
  unitId: string
  isTechnicalRole: boolean
}

export async function resolveEmployeeContext(db: SupabaseClient): Promise<EmployeeContext> {
  const { data: { user } } = await db.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data: authLink } = await db
    .from("employee_auth_links")
    .select("employee_id, access_status")
    .eq("auth_user_id", user.id)
    .maybeSingle()

  if (!authLink) throw new Error("EMPLOYEE_NOT_LINKED")
  if (authLink.access_status !== "active") throw new Error("EMPLOYEE_ACCESS_DISABLED")

  const { data: employee } = await db
    .from("employees")
    .select("status")
    .eq("id", authLink.employee_id)
    .single()

  if (!employee || employee.status !== "active") throw new Error("EMPLOYEE_INACTIVE")

  const { data: assignment } = await db
    .from("employee_assignments")
    .select("role_id, department_id, unit_id, role:roles!inner(is_technical)")
    .eq("employee_id", authLink.employee_id)
    .is("ended_at", null)
    .maybeSingle()
    .returns<{
      role_id: string
      department_id: string
      unit_id: string
      role: { is_technical: boolean }
    }>()

  if (!assignment) throw new Error("EMPLOYEE_NO_ASSIGNMENT")

  return {
    authUserId: user.id,
    employeeId: authLink.employee_id,
    roleId: assignment.role_id,
    departmentId: assignment.department_id,
    unitId: assignment.unit_id,
    isTechnicalRole: assignment.role.is_technical,
  }
}
