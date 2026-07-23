import type { CommunicationRepository, AuthorizationService, ActorContext } from "./contracts"
import type { InboundCommunicationEvent, MessageType, ConversationSummary } from "../types"
import { assertAiMayRespond, modeForStatus } from "../domain/state-machine"

export class CommunicationService {
  constructor(
    private readonly repo: CommunicationRepository,
    private readonly auth: AuthorizationService,
  ) {}

  async receiveInbound(event: InboundCommunicationEvent): Promise<ConversationSummary> {
    return this.repo.receiveInbound(event)
  }

  async getConversation(actor: ActorContext, id: string): Promise<ConversationSummary | null> {
    await this.auth.assertMayReadConversation(actor, id)
    return this.repo.getConversation(id)
  }

  async assignConversation(
    actor: ActorContext,
    input: { conversationId: string; idempotencyKey: string },
  ) {
    await this.auth.assertMayAssignConversation(actor, input.conversationId)
    return this.repo.assignConversation({
      ...input,
      employeeId: actor.employeeId,
      assignedByEmployeeId: actor.employeeId,
    })
  }

  async sendHumanMessage(
    actor: ActorContext,
    input: {
      conversationId: string
      idempotencyKey: string
      type: MessageType
      text?: string
      documentId?: string
    },
  ) {
    const conversation = await this.repo.getConversation(input.conversationId)
    if (!conversation) throw new Error("CONVERSATION_NOT_FOUND")
    assertAiMayRespond(modeForStatus(conversation.status))

    await this.auth.assertMayReadConversation(actor, input.conversationId)
    return this.repo.sendHumanMessage({ ...input, employeeId: actor.employeeId })
  }

  async transferConversation(
    actor: ActorContext,
    input: { conversationId: string; destinationQueueId: string; reason: string; idempotencyKey: string },
  ) {
    await this.auth.assertMayTransferConversation(actor, input.conversationId)
    return this.repo.transferConversation({ ...input, actorEmployeeId: actor.employeeId })
  }

  async closeConversation(
    actor: ActorContext,
    input: { conversationId: string; reason: string; classification: string; note?: string; idempotencyKey: string },
  ) {
    await this.auth.assertMayCloseConversation(actor, input.conversationId)
    return this.repo.closeConversation({ ...input, actorEmployeeId: actor.employeeId })
  }
}
