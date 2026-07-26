import { describe, expect, it } from "vitest";
import {
  assertValidSha256,
  assertDocumentNotDeleted,
  assertDocumentStatusTransition,
} from "@/modules/documents/domain/rules";

describe("documents domain rules", () => {
  it("aceita SHA-256 válido", () => {
    expect(() =>
      assertValidSha256("a".repeat(64))
    ).not.toThrow();
  });

  it("rejeita SHA-256 inválido", () => {
    expect(() => assertValidSha256("abc123")).toThrow("INVALID_SHA256");
  });

  it("bloqueia versão em documento deletado", () => {
    expect(() => assertDocumentNotDeleted("deleted"))
      .toThrow("DOCUMENT_ALREADY_DELETED");
  });

  it("permite transição pending_upload -> active", () => {
    expect(() =>
      assertDocumentStatusTransition("pending_upload", "active")
    ).not.toThrow();
  });

  it("bloqueia transição deleted -> active", () => {
    expect(() =>
      assertDocumentStatusTransition("deleted", "active")
    ).toThrow("INVALID_DOCUMENT_STATUS_TRANSITION:deleted->active");
  });

  it("permite active -> archived", () => {
    expect(() =>
      assertDocumentStatusTransition("active", "archived")
    ).not.toThrow();
  });

  it("bloqueia pending_review -> pending_upload", () => {
    expect(() =>
      assertDocumentStatusTransition("pending_review", "pending_upload")
    ).toThrow("INVALID_DOCUMENT_STATUS_TRANSITION:pending_review->pending_upload");
  });
});
