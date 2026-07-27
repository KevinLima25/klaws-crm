import type { DocumentStatus } from "../types";

const sha256Regex = /^[a-f0-9]{64}$/;

export function assertValidSha256(hash: string) {
  if (!sha256Regex.test(hash)) {
    throw new Error("INVALID_SHA256");
  }
}

export function assertDocumentNotDeleted(status: DocumentStatus) {
  if (status === "deleted") {
    throw new Error("DOCUMENT_ALREADY_DELETED");
  }
}

const statusTransitions: Record<DocumentStatus, readonly DocumentStatus[]> = {
  pending_upload: ["active", "failed"],
  active: ["processing", "archived", "deleted", "failed"],
  processing: ["active", "pending_review", "failed"],
  pending_review: ["active", "rejected", "archived", "deleted"],
  rejected: ["active", "archived", "deleted"],
  archived: ["active", "deleted"],
  deleted: [],
  failed: ["pending_upload", "active"],
};

export function assertDocumentStatusTransition(
  current: DocumentStatus,
  next: DocumentStatus,
) {
  if (!statusTransitions[current].includes(next)) {
    throw new Error(`INVALID_DOCUMENT_STATUS_TRANSITION:${current}->${next}`);
  }
}
