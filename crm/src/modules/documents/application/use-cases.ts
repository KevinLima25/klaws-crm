import type {
  DocumentAuthorizationService,
  DocumentDriveStorage,
  DocumentProcessingPort,
  DocumentRepository,
  DocumentSearchInput,
} from "./contracts";
import { randomBytes, createHash } from "node:crypto";
import { assertValidSha256, assertDocumentNotDeleted } from "../domain/rules";

export class CreateDocument {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, input: {
    folderId?: string;
    documentType: string;
    title: string;
    classification?: string;
    sourceSystem?: string;
  }) {
    await this.authorization.assertMayCreateDocument(actorEmployeeId);

    return this.repository.create({
      folderId: input.folderId ?? null,
      documentType: input.documentType,
      title: input.title,
      classification: input.classification ?? null,
      sourceSystem: input.sourceSystem ?? "klaws",
      createdByEmployeeId: actorEmployeeId,
    });
  }
}

export class SearchDocuments {
  constructor(private readonly repository: DocumentRepository) {}

  execute(input: DocumentSearchInput) {
    return this.repository.search(input);
  }
}

export class UploadDocumentVersion {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly driveStorage: DocumentDriveStorage,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, input: {
    documentId: string;
    fileName: string;
    mimeType: string;
    bytes: Buffer;
    origin: string;
    reason?: string;
    parentFolderId?: string;
  }) {
    await this.authorization.assertMayUpdateDocument(actorEmployeeId, input.documentId);

    const doc = await this.repository.getById(input.documentId);
    if (!doc) throw new Error("DOCUMENT_NOT_FOUND");
    assertDocumentNotDeleted((doc as Record<string, unknown>).status as import("@/modules/documents/types").DocumentStatus);

    const sha256 = this.computeSha256(input.bytes);
    assertValidSha256(sha256);

    const { fileId, sizeBytes } = await this.driveStorage.upload({
      fileName: input.fileName,
      mimeType: input.mimeType,
      bytes: input.bytes,
      parentFolderId: input.parentFolderId ?? "ROOT",
    });

    return this.repository.addVersion({
      documentId: input.documentId,
      fileName: input.fileName,
      mimeType: input.mimeType,
      sizeBytes,
      sha256,
      origin: input.origin,
      reason: input.reason ?? null,
      driveFileId: fileId,
      createdByEmployeeId: actorEmployeeId,
    });
  }

  private computeSha256(bytes: Buffer): string {
    return createHash("sha256").update(bytes).digest("hex");
  }
}

export class StartDocumentProcessing {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly processingPort: DocumentProcessingPort,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, input: {
    documentId: string;
    documentVersionId: string;
    processingType: string;
    provider: string;
    model?: string;
    inputHash: string;
  }) {
    await this.authorization.assertMayProcess(actorEmployeeId, input.documentId);

    const { processingId } = await this.repository.createProcessing({
      documentId: input.documentId,
      documentVersionId: input.documentVersionId,
      processingType: input.processingType,
      provider: input.provider,
      model: input.model ?? null,
      inputHash: input.inputHash,
    });

    await this.processingPort.enqueue({
      documentId: input.documentId,
      documentVersionId: input.documentVersionId,
      processingType: input.processingType,
    });

    return { processingId };
  }
}

export class CompleteDocumentProcessing {
  constructor(private readonly repository: DocumentRepository) {}

  async execute(input: {
    processingId: string;
    status: string;
    outputJson?: unknown;
    outputDriveFileId?: string;
    confidence?: number;
    costAmount?: number;
    durationMs?: number;
  }) {
    const reviewRequired = input.confidence != null && input.confidence < 0.7;

    await this.repository.updateProcessing({
      processingId: input.processingId,
      status: input.status,
      outputJson: input.outputJson ?? null,
      outputDriveFileId: input.outputDriveFileId ?? null,
      confidence: input.confidence ?? null,
      costAmount: input.costAmount ?? null,
      durationMs: input.durationMs ?? null,
      reviewRequired,
    });
  }
}

export class ReviewDocumentProcessing {
  constructor(private readonly repository: DocumentRepository) {}

  async execute(actorEmployeeId: string, input: {
    processingId: string;
    reviewRequired: boolean;
  }) {
    await this.repository.reviewProcessing({
      processingId: input.processingId,
      reviewRequired: input.reviewRequired,
      reviewedByEmployeeId: actorEmployeeId,
    });
  }
}

export class LinkDocument {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, input: {
    documentId: string;
    entityType: string;
    entityId: string;
    linkType?: string;
  }) {
    await this.authorization.assertMayUpdateDocument(actorEmployeeId, input.documentId);
    return this.repository.linkDocument({
      documentId: input.documentId,
      entityType: input.entityType,
      entityId: input.entityId,
      linkType: input.linkType ?? "attachment",
      createdByEmployeeId: actorEmployeeId,
    });
  }
}

export class ArchiveDocument {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, documentId: string) {
    await this.authorization.assertMayUpdateDocument(actorEmployeeId, documentId);
    return this.repository.updateStatus({
      documentId,
      status: "archived",
      actorEmployeeId,
    });
  }
}

export class RestoreDocument {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, documentId: string) {
    await this.authorization.assertMayUpdateDocument(actorEmployeeId, documentId);
    return this.repository.updateStatus({
      documentId,
      status: "active",
      actorEmployeeId,
    });
  }
}

export class CreateTemporaryShare {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly authorization: DocumentAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, input: {
    documentId: string;
    shareType: string;
    expiresAt: string;
  }) {
    await this.authorization.assertMayShare(actorEmployeeId, input.documentId);
    const token = createHash("sha256").update(randomBytes(32).toString("hex")).digest("hex");
    const tokenHash = token;

    return this.repository.createShare({
      documentId: input.documentId,
      shareType: input.shareType,
      tokenHash,
      expiresAt: input.expiresAt,
      createdByEmployeeId: actorEmployeeId,
    });
  }
}
