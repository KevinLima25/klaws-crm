import type { ConversationMode, ConversationStatus } from "../types";

const allowedTransitions: Record<ConversationStatus, readonly ConversationStatus[]> = {
  new: ["identifying", "cancelled"],
  identifying: ["routing", "cancelled"],
  routing: ["queued", "cancelled"],
  queued: ["assigned", "cancelled"],
  assigned: ["in_service", "transferred", "closed", "cancelled"],
  in_service: ["waiting_customer", "waiting_internal", "transferred", "closed"],
  waiting_customer: ["in_service", "transferred", "closed"],
  waiting_internal: ["in_service", "transferred", "closed"],
  transferred: ["queued"],
  closed: [],
  cancelled: [],
};

export function assertStatusTransition(
  current: ConversationStatus,
  next: ConversationStatus,
): void {
  if (!allowedTransitions[current].includes(next)) {
    throw new Error(`INVALID_STATE_TRANSITION:${current}->${next}`);
  }
}

export function assertAiMayRespond(mode: ConversationMode): void {
  if (mode === "human" || mode === "closed") {
    throw new Error("AI_HANDOFF_LOCKED");
  }
}

export function modeForStatus(status: ConversationStatus): ConversationMode {
  if (status === "closed" || status === "cancelled") return "closed";
  if (status === "queued") return "queued";
  if (
    status === "assigned" ||
    status === "in_service" ||
    status === "waiting_customer" ||
    status === "waiting_internal" ||
    status === "transferred"
  ) return "human";
  return "ai_triage";
}
