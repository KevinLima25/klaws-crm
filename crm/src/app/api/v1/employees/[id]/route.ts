import { createClient } from "@/lib/supabase/server"
import { SupabaseEmployeeRepository } from "@/modules/employee/infrastructure/supabase-repository"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const repo = new SupabaseEmployeeRepository(supabase)
    const employee = await repo.getById(id)
    if (!employee) return apiError("NOT_FOUND", "Employee not found", 404)
    return apiOk(employee)
  } catch (err: unknown) {
    return apiError("EMPLOYEE_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
