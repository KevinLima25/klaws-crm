export const conversationStatuses = [
  "new",
  "identifying",
  "routing",
  "queued",
  "assigned",
  "in_service",
  "waiting_customer",
  "waiting_internal",
  "transferred",
  "closed",
  "cancelled",
] as const;

export type ConversationStatus = (typeof conversationStatuses)[number];

export const conversationModes = [
  "ai_triage",
  "queued",
  "human",
  "closed",
] as const;

export type ConversationMode = (typeof conversationModes)[number];

export type MessageType =
  | "text"
  | "image"
  | "document"
  | "audio"
  | "video"
  | "location"
  | "system"
  | "template";

export type DeliveryStatus =
  | "pending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface InboundCommunicationEvent {
  eventId: string;
  channel: "whatsapp";
  contact: {
    externalId: string;
    phone?: string;
    displayName?: string;
  };
  message: {
    providerMessageId: string;
    type: MessageType;
    text?: string;
    timestamp: string;
    providerPayload?: unknown;
  };
}

export interface ConversationSummary {
  id: string;
  status: ConversationStatus;
  mode: ConversationMode;
  departmentId: string | null;
  lastMessageAt: string;
  queuePosition?: number | null;
  assignedEmployeeId?: string | null;
}
