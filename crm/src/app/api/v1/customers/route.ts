import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerRepository } from "@/modules/customer/infrastructure/supabase-repository"
import { extractCustomerActorContext } from "@/modules/customer/application/auth"
import { apiOk, apiError } from "@/modules/customer/api/http"
import { createCustomerSchema } from "@/modules/customer/schemas"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const supabase = await createClient()
    await extractCustomerActorContext(supabase)
    const repo = new SupabaseCustomerRepository(supabase)
    const results = await repo.search({
      name: searchParams.get("name") || undefined,
      enrollment: searchParams.get("enrollment") || undefined,
      cpf: searchParams.get("cpf") || undefined,
      phone: searchParams.get("phone") || undefined,
      email: searchParams.get("email") || undefined,
      limit: Number(searchParams.get("limit")) || 50,
      offset: Number(searchParams.get("offset")) || 0,
    })
    return apiOk(results)
  } catch (err: unknown) {
    return apiError("CUSTOMERS_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = createCustomerSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractCustomerActorContext(supabase)
    const repo = new SupabaseCustomerRepository(supabase)
    const result = await repo.create({ ...parsed.data, sourceSystem: parsed.data.sourceSystem ?? "klaws" })
    return apiOk(result, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg.includes("uq_customers_cpf")) {
      return apiError("DUPLICATE_CPF", "CPF já cadastrado", 409)
    }
    return apiError("CUSTOMER_CREATE_FAILED", msg, 500)
  }
}
