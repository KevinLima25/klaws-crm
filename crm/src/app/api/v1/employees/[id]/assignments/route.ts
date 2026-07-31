import { createClient } from "@/lib/supabase/server"
import { SupabaseEmployeeRepository } from "@/modules/employee/infrastructure/supabase-repository"
import { assertSupervisorIsValid } from "@/modules/employee/domain/rules"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("employee_assignments")
      .select("*, role:roles(name), department:departments(name), unit:units(name)")
      .eq("employee_id", id)
      .order("started_at", { ascending: false })
    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return apiError("ASSIGNMENTS_FETCH_FAILED", msg, 500)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    assertSupervisorIsValid(id, body.supervisorEmployeeId)

    const supabase = await createClient()
    const repo = new SupabaseEmployeeRepository(supabase)
    const result = await repo.createAssignment({
      employeeId: id,
      roleId: body.roleId,
      departmentId: body.departmentId,
      unitId: body.unitId,
      supervisorEmployeeId: body.supervisorEmployeeId,
      reason: body.reason,
      actorEmployeeId: body.actorEmployeeId || id,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === "EMPLOYEE_CANNOT_SUPERVISE_SELF") {
      return apiError("EMPLOYEE_CANNOT_SUPERVISE_SELF", msg, 400)
    }
    return apiError("ASSIGNMENT_CREATE_FAILED", msg, 500)
  }
}
