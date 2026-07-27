import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerRepository } from "@/modules/customer/infrastructure/supabase-repository"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = await createClient()
    const repo = new SupabaseCustomerRepository(supabase)
    const results = await repo.search({
      enrollment: body.enrollment,
      cpf: body.cpf,
      phone: body.phone,
      email: body.email,
      name: body.name,
      limit: body.limit ?? 50,
      offset: body.offset ?? 0,
    })
    return apiOk(results)
  } catch (err: unknown) {
    return apiError("SEARCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
