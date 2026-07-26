import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerRepository } from "@/modules/customer/infrastructure/supabase-repository"
import { SupabaseCustomerAuthorizationService } from "@/modules/customer/application/auth"
import { apiOk, apiError } from "@/modules/customer/api/http"
import { assertCustomerStatusTransition } from "@/modules/customer/domain/rules"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { nextStatus, reason } = await request.json()
    assertCustomerStatusTransition("active", nextStatus)

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return apiError("Unauthorized", "Not authenticated", 401)

    const auth = new SupabaseCustomerAuthorizationService(supabase)
    await auth.assertMayChangeStatus(user.id, id)

    const repo = new SupabaseCustomerRepository(supabase)
    await repo.changeStatus({ customerId: id, nextStatus, reason, actorEmployeeId: user.id, sourceSystem: "klaws" })
    return apiOk({ status: nextStatus })
  } catch (err: any) {
    return apiError("STATUS_CHANGE_FAILED", err.message, 500)
  }
}
