import type { SupabaseClient } from "@supabase/supabase-js"
import type { DocumentAuthorizationService } from "./contracts"

export class SupabaseDocumentAuthorizationService implements DocumentAuthorizationService {
  constructor(private readonly db: SupabaseClient) {}

  async assertMayCreateDocument(actorEmployeeId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayReadDocument(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayUpdateDocument(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const cargo = await this.resolveCargo(actorEmployeeId)
    const allowed = ["GERENTE", "ASSISTENTE FINANCEIRO", "LIDER VENDAS", "LIDER COBRANCA"]
    if (!allowed.some((c) => cargo.includes(c))) throw new Error("DOCUMENT_ACCESS_DENIED")
  }

  async assertMayDeleteDocument(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const cargo = await this.resolveCargo(actorEmployeeId)
    const allowed = ["GERENTE", "ASSISTENTE FINANCEIRO"]
    if (!allowed.some((c) => cargo.includes(c))) throw new Error("DOCUMENT_ACCESS_DENIED")
  }

  async assertMayDownload(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayProcess(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
  }

  async assertMayShare(actorEmployeeId: string, _documentId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const cargo = await this.resolveCargo(actorEmployeeId)
    const allowed = ["GERENTE", "ASSISTENTE FINANCEIRO"]
    if (!allowed.some((c) => cargo.includes(c))) throw new Error("DOCUMENT_ACCESS_DENIED")
  }

  async assertMayReview(actorEmployeeId: string, _processingId: string): Promise<void> {
    if (!actorEmployeeId) throw new Error("EMPLOYEE_NOT_AUTHORIZED")
    const cargo = await this.resolveCargo(actorEmployeeId)
    const allowed = ["GERENTE", "ASSISTENTE FINANCEIRO"]
    if (!allowed.some((c) => cargo.includes(c))) throw new Error("DOCUMENT_ACCESS_DENIED")
  }

  private async resolveCargo(actorEmployeeId: string): Promise<string> {
    const { data: profile } = await this.db
      .from("profiles")
      .select("cargo")
      .eq("id", actorEmployeeId)
      .maybeSingle()
    return (profile?.cargo || "").toUpperCase()
  }
}

export async function extractDocumentActorContext(db: SupabaseClient): Promise<{ employeeId: string }> {
  const { data: { user } } = await db.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  return { employeeId: user.id }
}
