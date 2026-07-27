import type {
  ConversationSummary,
  InboundCommunicationEvent,
  MessageType,
} from "../types";

export interface CommunicationRepository {
  receiveInbound(event: InboundCommunicationEvent): Promise<ConversationSummary>;
  getConversation(id: string): Promise<ConversationSummary | null>;
  assignConversation(input: {
    conversationId: string;
    employeeId: string;
    assignedByEmployeeId: string;
    idempotencyKey: string;
  }): Promise<{ assignmentId: string }>;
  sendHumanMessage(input: {
    conversationId: string;
    employeeId: string;
    idempotencyKey: string;
    type: MessageType;
    text?: string;
    documentId?: string;
  }): Promise<{ messageId: string }>;
  transferConversation(input: {
    conversationId: string;
    actorEmployeeId: string;
    destinationQueueId: string;
    reason: string;
    idempotencyKey: string;
  }): Promise<void>;
  closeConversation(input: {
    conversationId: string;
    actorEmployeeId: string;
    reason: string;
    classification: string;
    note?: string;
    idempotencyKey: string;
  }): Promise<void>;
}

export interface ActorContext {
  employeeId: string;
  roleCode: string;
  departmentIds: string[];
}

export interface AuthorizationService {
  assertMayReadConversation(actor: ActorContext, conversationId: string): Promise<void>;
  assertMayAssignConversation(actor: ActorContext, conversationId: string): Promise<void>;
  assertMayTransferConversation(actor: ActorContext, conversationId: string): Promise<void>;
  assertMayCloseConversation(actor: ActorContext, conversationId: string): Promise<void>;
}
