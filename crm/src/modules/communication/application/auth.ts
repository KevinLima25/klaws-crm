import type { AuthorizationService, ActorContext } from "./contracts"
import type { SupabaseClient } from "@supabase/supabase-js"

const LEADER_CARGOS = ["GERENTE", "LIDER DE VENDAS", "LIDER DE COBRANCA", "COORDENADOR", "ASSISTENTE FINANCEIRO"]
const ALL_CARGOS = ["VENDEDOR", "COORDENADOR", "LIDER DE VENDAS", "LIDER DE COBRANCA", "AUXILIAR DE COBRANCA", "ASSISTENTE FINANCEIRO", "GERENTE", "POS-VENDAS", "POS VENDAS", "ASSESSOR DE PARCERIAS", "ASSESSOR DE EXPANSAO DE PARCERIAS", "ASSISTENTE FINANCEIRO", "CONCILIADOR"]

export class SupabaseAuthorizationService implements AuthorizationService {
  constructor(private readonly db: SupabaseClient) {}

  async assertMayReadConversation(actor: ActorContext, _conversationId: string): Promise<void> {
    if (!actor.employeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayAssignConversation(actor: ActorContext, _conversationId: string): Promise<void> {
    if (!actor.employeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const upper = actor.roleCode.toUpperCase()
    if (!ALL_CARGOS.some((c) => upper.includes(c))) {
      throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    }
  }

  async assertMayTransferConversation(actor: ActorContext, _conversationId: string): Promise<void> {
    if (!actor.employeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const upper = actor.roleCode.toUpperCase()
    const isLeader = LEADER_CARGOS.some((c) => upper.includes(c))
    if (!isLeader) throw new Error("TRANSFER_NOT_ALLOWED")
  }

  async assertMayCloseConversation(actor: ActorContext, _conversationId: string): Promise<void> {
    if (!actor.employeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }
}

export async function extractActorContext(db: SupabaseClient): Promise<ActorContext> {
  const { data: { user } } = await db.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data: profile } = await db
    .from("profiles")
    .select("cargo")
    .eq("id", user.id)
    .maybeSingle()

  const cargo = profile?.cargo || user.user_metadata?.cargo || ""

  return {
    employeeId: user.id,
    roleCode: cargo,
    departmentIds: [],
  }
}
