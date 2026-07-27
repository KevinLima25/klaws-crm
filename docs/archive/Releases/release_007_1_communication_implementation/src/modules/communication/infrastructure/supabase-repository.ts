import type { SupabaseClient } from "@supabase/supabase-js";
import type { CommunicationRepository } from "../application/contracts";
import type { InboundCommunicationEvent } from "../types";

export class SupabaseCommunicationRepository implements CommunicationRepository {
  constructor(private readonly db: SupabaseClient) {}

  async receiveInbound(event: InboundCommunicationEvent) {
    // TODO: Implementar como transação/RPC:
    // 1. localizar/criar canal;
    // 2. localizar/criar contato;
    // 3. localizar/criar conversa aberta;
    // 4. inserir mensagem de forma idempotente;
    // 5. atualizar last_message_at;
    // 6. registrar evento.
    throw new Error("NOT_IMPLEMENTED");
  }

  async getConversation(id: string) {
    const { data, error } = await this.db
      .from("communication_conversations")
      .select("id,status,mode,department_id,last_message_at")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      status: data.status,
      mode: data.mode,
      departmentId: data.department_id,
      lastMessageAt: data.last_message_at,
    };
  }

  async assignConversation(input: {
    conversationId: string;
    employeeId: string;
    assignedByEmployeeId: string;
    idempotencyKey: string;
  }) {
    const { data, error } = await this.db.rpc("communication_assign_conversation", {
      p_conversation_id: input.conversationId,
      p_employee_id: input.employeeId,
      p_assigned_by_employee_id: input.assignedByEmployeeId,
      p_event_key: input.idempotencyKey,
    });

    if (error) throw error;
    return { assignmentId: data as string };
  }

  async sendHumanMessage(): Promise<{ messageId: string }> {
    throw new Error("NOT_IMPLEMENTED");
  }

  async transferConversation(): Promise<void> {
    throw new Error("NOT_IMPLEMENTED");
  }

  async closeConversation(): Promise<void> {
    throw new Error("NOT_IMPLEMENTED");
  }
}
