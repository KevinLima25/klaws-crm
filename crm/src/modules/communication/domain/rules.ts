import type { ConversationStatus } from "../types"

export function assertValidStatusTransition(
  current: ConversationStatus,
  next: ConversationStatus,
): void {
  const allowed: Record<ConversationStatus, ConversationStatus[]> = {
    new: ["identifying", "routing", "closed", "cancelled"],
    identifying: ["routing", "closed", "cancelled"],
    routing: ["queued", "closed", "cancelled"],
    queued: ["assigned", "closed", "cancelled"],
    assigned: ["in_service", "transferred", "closed", "cancelled"],
    in_service: ["waiting_customer", "waiting_internal", "transferred", "closed", "cancelled"],
    waiting_customer: ["in_service", "transferred", "closed", "cancelled"],
    waiting_internal: ["in_service", "transferred", "closed", "cancelled"],
    transferred: ["assigned", "closed", "cancelled"],
    closed: [],
    cancelled: [],
  }

  const nextStates = allowed[current]
  if (!nextStates || !nextStates.includes(next)) {
    throw new Error(
      `INVALID_STATUS_TRANSITION: Cannot transition from '${current}' to '${next}'`,
    )
  }
}

export function assertConversationNotClosed(status: ConversationStatus): void {
  if (status === "closed" || status === "cancelled") {
    throw new Error("CONVERSATION_ALREADY_CLOSED")
  }
}

export function validateMessageBody(text: string, maxLength = 4096): void {
  if (!text || text.trim().length === 0) {
    throw new Error("MESSAGE_BODY_EMPTY")
  }
  if (text.length > maxLength) {
    throw new Error(`MESSAGE_BODY_TOO_LONG: Max ${maxLength} characters`)
  }
}
