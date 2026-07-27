import type { SupabaseClient } from "@supabase/supabase-js"
import type { CustomerAuthorizationService } from "./contracts"

export class SupabaseCustomerAuthorizationService implements CustomerAuthorizationService {
  constructor(private readonly db: SupabaseClient) {}

  async assertMayReadCustomer(actorEmployeeId: string, _customerId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayCreateCustomer(actorEmployeeId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayEditCustomer(actorEmployeeId: string, _customerId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayViewTimeline(actorEmployeeId: string, _customerId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const { data: profile } = await this.db
      .from("profiles")
      .select("cargo")
      .eq("id", actorEmployeeId)
      .maybeSingle()
    const cargo = (profile?.cargo || "").toUpperCase()
    const isLeader = ["GERENTE", "LIDER DE VENDAS", "LIDER DE COBRANCA", "ASSISTENTE FINANCEIRO", "COORDENADOR"]
      .some((c) => cargo.includes(c))
    if (!isLeader) throw new Error("TIMELINE_RESTRICTED")
  }

  async assertMayChangeStatus(actorEmployeeId: string, _customerId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayAttachDocument(actorEmployeeId: string, _customerId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }
}

export async function extractCustomerActorContext(db: SupabaseClient): Promise<{ employeeId: string; roleCode: string }> {
  const { data: { user } } = await db.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data: profile } = await db
    .from("profiles")
    .select("cargo")
    .eq("id", user.id)
    .maybeSingle()

  return {
    employeeId: user.id,
    roleCode: profile?.cargo || user.user_metadata?.cargo || "",
  }
}
