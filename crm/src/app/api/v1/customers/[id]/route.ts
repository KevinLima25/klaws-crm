import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerRepository } from "@/modules/customer/infrastructure/supabase-repository"
import { SupabaseCustomerAuthorizationService } from "@/modules/customer/application/auth"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return apiError("Unauthorized", "Not authenticated", 401)

    const auth = new SupabaseCustomerAuthorizationService(supabase)
    await auth.assertMayReadCustomer(user.id, id)

    const repo = new SupabaseCustomerRepository(supabase)
    const customer = await repo.getById(id)
    if (!customer) return apiError("NOT_FOUND", "Customer not found", 404)
    return apiOk(customer)
  } catch (err: unknown) {
    return apiError("CUSTOMER_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
