import type { DocumentStatus } from "../types";

export interface DocumentSearchInput {
  title?: string;
  documentType?: string;
  status?: DocumentStatus;
  folderId?: string;
  entityType?: string;
  entityId?: string;
  limit?: number;
  offset?: number;
}

export interface DocumentRepository {
  create(input: {
    folderId: string | null;
    documentType: string;
    title: string;
    classification: string | null;
    sourceSystem: string;
    createdByEmployeeId: string | null;
  }): Promise<{ documentId: string }>;

  addVersion(input: {
    documentId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    origin: string;
    reason: string | null;
    driveFileId: string;
    createdByEmployeeId: string | null;
  }): Promise<{ versionId: string; versionNumber: number }>;

  getById(id: string): Promise<unknown | null>;

  getVersion(versionId: string): Promise<unknown | null>;

  search(input: DocumentSearchInput): Promise<unknown[]>;

  updateStatus(input: {
    documentId: string;
    status: DocumentStatus;
    actorEmployeeId: string | null;
  }): Promise<void>;

  linkDocument(input: {
    documentId: string;
    entityType: string;
    entityId: string;
    linkType: string;
    createdByEmployeeId: string | null;
  }): Promise<{ linkId: string }>;

  unlinkDocument(linkId: string): Promise<void>;

  createShare(input: {
    documentId: string;
    shareType: string;
    tokenHash: string | null;
    expiresAt: string;
    createdByEmployeeId: string;
  }): Promise<{ shareId: string }>;

  revokeShare(shareId: string): Promise<void>;

  createProcessing(input: {
    documentId: string;
    documentVersionId: string;
    processingType: string;
    provider: string;
    model: string | null;
    inputHash: string;
  }): Promise<{ processingId: string }>;

  updateProcessing(input: {
    processingId: string;
    status: string;
    outputJson: unknown | null;
    outputDriveFileId: string | null;
    confidence: number | null;
    costAmount: number | null;
    durationMs: number | null;
    reviewRequired: boolean;
  }): Promise<void>;

  reviewProcessing(input: {
    processingId: string;
    reviewRequired: boolean;
    reviewedByEmployeeId: string;
  }): Promise<void>;
}

export interface DocumentAuthorizationService {
  assertMayCreateDocument(actorEmployeeId: string): Promise<void>;
  assertMayReadDocument(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayUpdateDocument(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayDeleteDocument(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayDownload(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayProcess(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayShare(actorEmployeeId: string, documentId: string): Promise<void>;
  assertMayReview(actorEmployeeId: string, processingId: string): Promise<void>;
}

export interface DocumentProcessingPort {
  enqueue(input: {
    documentId: string;
    documentVersionId: string;
    processingType: string;
  }): Promise<{ jobId: string }>;
}

export interface DocumentDriveStorage {
  upload(input: {
    fileName: string;
    mimeType: string;
    bytes: Buffer;
    parentFolderId: string;
  }): Promise<{ fileId: string; sizeBytes: number }>;

  download(fileId: string): Promise<Buffer>;

  deleteFile(fileId: string): Promise<void>;
}
