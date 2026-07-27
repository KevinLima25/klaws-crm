import { createClient } from "@/lib/supabase/server"
import { SupabaseEmployeeRepository } from "@/modules/employee/infrastructure/supabase-repository"
import { resolveEmployeeContext } from "@/modules/employee/auth/resolve-employee-context"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const supabase = await createClient()
    await resolveEmployeeContext(supabase)
    const repo = new SupabaseEmployeeRepository(supabase)
    const results = await repo.search({
      enrollment: searchParams.get("enrollment") || undefined,
      email: searchParams.get("email") || undefined,
      name: searchParams.get("name") || undefined,
      status: searchParams.get("status") || undefined,
      departmentId: searchParams.get("departmentId") || undefined,
      roleId: searchParams.get("roleId") || undefined,
      limit: Number(searchParams.get("limit")) || 50,
      offset: Number(searchParams.get("offset")) || 0,
    })
    return apiOk(results)
  } catch (err: unknown) {
    return apiError("EMPLOYEES_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = await createClient()
    const actor = await resolveEmployeeContext(supabase)
    if (actor.isTechnicalRole) return apiError("EMPLOYEE_ACCESS_DENIED", "Ação não permitida para perfil técnico", 403)

    const repo = new SupabaseEmployeeRepository(supabase)
    const result = await repo.create({
      internalEnrollment: body.internalEnrollment,
      fullName: body.fullName,
      cpf: body.cpf,
      corporateEmail: body.corporateEmail,
      phone: body.phone,
      hiredAt: body.hiredAt,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes("uq_employee_internal_enrollment")) {
      return apiError("DUPLICATE_ENROLLMENT", "Matrícula já existe", 409)
    }
    return apiError("EMPLOYEE_CREATE_FAILED", msg, 500)
  }
}
