import type { SupabaseClient } from "@supabase/supabase-js"
import type { CommunicationRepository } from "../application/contracts"
import type {
  ConversationSummary,
  ConversationStatus,
  ConversationMode,
  InboundCommunicationEvent,
  MessageType,
} from "../types"
import { assertStatusTransition } from "../domain/state-machine"

function summaryFromRow(row: Record<string, unknown>): ConversationSummary {
  return {
    id: row.id as string,
    status: row.status as ConversationStatus,
    mode: row.mode as ConversationMode,
    departmentId: row.department_id as string,
    lastMessageAt: row.last_message_at as string,
    queuePosition: (row.queue_position as number | null) ?? null,
    assignedEmployeeId: (row.assigned_employee_id as string | null) ?? null,
  }
}

export class SupabaseCommunicationRepository implements CommunicationRepository {
  constructor(private readonly db: SupabaseClient) {}

  async receiveInbound(event: InboundCommunicationEvent): Promise<ConversationSummary> {
    const { error, data } = await this.db.rpc("communication_receive_inbound", {
      p_event_id: event.eventId,
      p_channel_code: "whatsapp_oficial",
      p_external_contact_id: event.contact.externalId,
      p_phone: event.contact.phone ?? null,
      p_display_name: event.contact.displayName ?? null,
      p_provider_message_id: event.message.providerMessageId,
      p_message_type: event.message.type,
      p_body_text: event.message.text ?? null,
      p_provider_payload: event.message.providerPayload ?? null,
      p_received_at: event.message.timestamp,
    })

    if (error) throw error
    return summaryFromRow(data)
  }

  async getConversation(id: string): Promise<ConversationSummary | null> {
    const { data, error } = await this.db
      .from("communication_conversations")
      .select(`
        id, status, mode, department_id, last_message_at,
        queue_position:communication_queue_entries!inner(
          select public.communication_queue_position($1)
        ),
        assigned_employee_id:communication_assignments!inner(
          employee_id
        )
      `)
      .eq("id", id)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return summaryFromRow(data as unknown as Record<string, unknown>)
  }

  async assignConversation(input: {
    conversationId: string
    employeeId: string
    assignedByEmployeeId: string
    idempotencyKey: string
  }) {
    const { data, error } = await this.db.rpc("communication_assign_conversation", {
      p_conversation_id: input.conversationId,
      p_employee_id: input.employeeId,
      p_assigned_by_employee_id: input.assignedByEmployeeId,
      p_event_key: input.idempotencyKey,
    })

    if (error) {
      if (error.message?.includes("CONVERSATION_ALREADY_ASSIGNED")) {
        throw new Error("CONVERSATION_ALREADY_ASSIGNED")
      }
      throw error
    }

    return { assignmentId: data as string }
  }

  async sendHumanMessage(input: {
    conversationId: string
    employeeId: string
    idempotencyKey: string
    type: MessageType
    text?: string
    documentId?: string
  }) {
    const conversation = await this.getConversation(input.conversationId)
    if (!conversation) throw new Error("CONVERSATION_NOT_FOUND")
    if (conversation.mode === "closed") throw new Error("CONVERSATION_ALREADY_CLOSED")

    const { data, error } = await this.db
      .from("communication_messages")
      .insert({
        conversation_id: input.conversationId,
        channel_id: (await this.getConversationChannel(input.conversationId)),
        idempotency_key: input.idempotencyKey,
        direction: "outbound",
        sender_type: "employee",
        sender_employee_id: input.employeeId,
        message_type: input.type,
        body_text: input.text ?? null,
        document_id: input.documentId ?? null,
        delivery_status: "sent",
        sent_at: new Date().toISOString(),
      })
      .select("id")
      .single()

    if (error) {
      if (error.message?.includes("idempotency") || error.message?.includes("duplicate")) {
        throw new Error("MESSAGE_DUPLICATE")
      }
      throw error
    }

    await this.db
      .from("communication_conversations")
      .update({ last_message_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", input.conversationId)

    return { messageId: data.id }
  }

  async transferConversation(input: {
    conversationId: string
    actorEmployeeId: string
    destinationQueueId: string
    reason: string
    idempotencyKey: string
  }): Promise<void> {
    const conversation = await this.getConversation(input.conversationId)
    if (!conversation) throw new Error("CONVERSATION_NOT_FOUND")
    assertStatusTransition(conversation.status, "transferred")

    const { error } = await this.db.rpc("communication_transfer_conversation", {
      p_conversation_id: input.conversationId,
      p_actor_employee_id: input.actorEmployeeId,
      p_destination_queue_id: input.destinationQueueId,
      p_reason: input.reason,
      p_event_key: input.idempotencyKey,
    })

    if (error) {
      if (error.message?.includes("TRANSFER_NOT_ALLOWED")) throw new Error("TRANSFER_NOT_ALLOWED")
      throw error
    }
  }

  async closeConversation(input: {
    conversationId: string
    actorEmployeeId: string
    reason: string
    classification: string
    note?: string
    idempotencyKey: string
  }): Promise<void> {
    const conversation = await this.getConversation(input.conversationId)
    if (!conversation) throw new Error("CONVERSATION_NOT_FOUND")
    assertStatusTransition(conversation.status, "closed")

    const { error } = await this.db.rpc("communication_close_conversation", {
      p_conversation_id: input.conversationId,
      p_actor_employee_id: input.actorEmployeeId,
      p_reason: input.reason,
      p_classification: input.classification,
      p_note: input.note ?? null,
      p_event_key: input.idempotencyKey,
    })

    if (error) {
      if (error.message?.includes("CONVERSATION_ALREADY_CLOSED")) throw new Error("CONVERSATION_ALREADY_CLOSED")
      throw error
    }
  }

  private async getConversationChannel(conversationId: string): Promise<string> {
    const { data, error } = await this.db
      .from("communication_conversations")
      .select("contact_id")
      .eq("id", conversationId)
      .single()

    if (error || !data) throw new Error("CONVERSATION_NOT_FOUND")

    const { data: contact } = await this.db
      .from("communication_contacts")
      .select("channel_id")
      .eq("id", data.contact_id)
      .single()

    if (!contact) throw new Error("CONTACT_NOT_FOUND")
    return contact.channel_id
  }
}
