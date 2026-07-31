import type { SupabaseClient } from "@supabase/supabase-js"
import type { EmployeeRepository, EmployeeSearchInput } from "../application/contracts"
import type { EmployeeSummary } from "../types"
import { normalizeEnrollment } from "../domain/rules"

export class SupabaseEmployeeRepository implements EmployeeRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: EmployeeSearchInput) {
    const limit = Math.min(input.limit ?? 50, 200)
    const offset = input.offset ?? 0

    let query = this.db
      .from("employees")
      .select(`
        id, internal_enrollment, full_name, cpf, corporate_email, status
      `)

    if (input.enrollment) {
      query = query.eq("internal_enrollment", normalizeEnrollment(input.enrollment))
    }
    if (input.email) {
      query = query.ilike("corporate_email", input.email.trim().toLowerCase())
    }
    if (input.name) {
      query = query.ilike("full_name", `%${input.name}%`)
    }
    if (input.status) {
      query = query.eq("status", input.status)
    }
    if (input.departmentId || input.roleId) {
      let assignmentQuery = this.db.from("employee_assignments").select("employee_id").is("ended_at", null)
      if (input.departmentId) assignmentQuery = assignmentQuery.eq("department_id", input.departmentId)
      if (input.roleId) assignmentQuery = assignmentQuery.eq("role_id", input.roleId)
      const { data: assignments } = await assignmentQuery
      if (assignments) {
        query = query.in("id", assignments.map((a: Record<string, unknown>) => a.employee_id as string))
      }
    }

    const { data, error } = await query
      .order("full_name")
      .range(offset, offset + limit - 1)

    if (error) throw error
    if (!data) return []

    const ids = data.map((r: Record<string, unknown>) => r.id as string)
    const assignments = await this.resolveAssignments(ids)
    const assignmentMap = new Map(assignments.map((a: Record<string, unknown>) => [a.employee_id as string, a]))

    return data.map((row: Record<string, unknown>) => ({
      id: row.id as string,
      internalEnrollment: row.internal_enrollment as string,
      fullName: row.full_name as string,
      maskedCpf: row.cpf ? `${(row.cpf as string).slice(0, 3)}.***.***-${(row.cpf as string).slice(-2)}` : null,
      corporateEmail: row.corporate_email as string,
      status: row.status as string,
      roleName: (assignmentMap.get(row.id as string) as Record<string, unknown>)?.role_name as string ?? null,
      departmentName: (assignmentMap.get(row.id as string) as Record<string, unknown>)?.department_name as string ?? null,
    })) as EmployeeSummary[]
  }

  async getById(id: string) {
    const { data, error } = await this.db
      .from("employees")
      .select(`
        *,
        auth_link:employee_auth_links(*),
        assignments:employee_assignments(
          *, role:roles(*), department:departments(*), unit:units(*)
        ),
        sessions:employee_sessions(*),
        audit:employee_audit_events(*)
      `)
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === "PGRST116") return null
      throw error
    }
    return data
  }

  async create(input: {
    internalEnrollment: string
    fullName: string
    cpf?: string
    corporateEmail: string
    phone?: string
    hiredAt?: string
  }) {
    const { data, error } = await this.db.from("employees").insert({
      internal_enrollment: normalizeEnrollment(input.internalEnrollment),
      full_name: input.fullName,
      cpf: input.cpf?.replace(/\D/g, "") ?? null,
      corporate_email: input.corporateEmail.trim().toLowerCase(),
      phone: input.phone ?? null,
      hired_at: input.hiredAt ?? null,
    }).select("id").single()

    if (error) throw error
    return { employeeId: data.id as string }
  }

  async createAssignment(input: {
    employeeId: string
    roleId: string
    departmentId: string
    unitId: string
    supervisorEmployeeId?: string
    reason?: string
    actorEmployeeId: string
  }) {
    const { data: existing } = await this.db
      .from("employee_assignments")
      .select("id")
      .eq("employee_id", input.employeeId)
      .is("ended_at", null)
      .maybeSingle()

    if (existing) {
      await this.db
        .from("employee_assignments")
        .update({ ended_at: new Date().toISOString(), reason: input.reason ?? "Replaced by new assignment", updated_at: new Date().toISOString() })
        .eq("id", existing.id)
    }

    const { data, error } = await this.db.from("employee_assignments").insert({
      employee_id: input.employeeId,
      role_id: input.roleId,
      department_id: input.departmentId,
      unit_id: input.unitId,
      supervisor_employee_id: input.supervisorEmployeeId ?? null,
      reason: input.reason ?? null,
      created_by_employee_id: input.actorEmployeeId,
    }).select("id").single()

    if (error) throw error
    return { assignmentId: data.id as string }
  }

  async revokeSession(input: {
    employeeId: string
    sessionId: string
    reason: string
    actorEmployeeId: string
  }) {
    const { error } = await this.db
      .from("employee_sessions")
      .update({ revoked_at: new Date().toISOString(), revocation_reason: input.reason })
      .eq("id", input.sessionId)
      .eq("employee_id", input.employeeId)

    if (error) throw error
  }

  private async resolveAssignments(employeeIds: string[]) {
    if (employeeIds.length === 0) return []
    const { data } = await this.db
      .from("employee_assignments")
      .select(`
        employee_id,
        role_name:roles(name),
        department_name:departments(name)
      `)
      .in("employee_id", employeeIds)
      .is("ended_at", null)
    return data ?? []
  }
}
