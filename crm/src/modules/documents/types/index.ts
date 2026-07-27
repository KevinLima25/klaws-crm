export const documentStatuses = [
  "pending_upload","active","processing","pending_review","rejected","archived","deleted","failed",
] as const;

export type DocumentStatus = (typeof documentStatuses)[number];

export const documentProcessingStatuses = [
  "queued","running","completed","failed","skipped",
] as const;

export type DocumentProcessingStatus = (typeof documentProcessingStatuses)[number];

export const documentLinkTypes = [
  "attachment","cover","proof","contract","report","temporary","artifact",
] as const;

export type DocumentLinkType = (typeof documentLinkTypes)[number];

export interface DocumentSummary {
  id: string;
  title: string;
  documentType: string;
  status: DocumentStatus;
  currentVersionNumber: number;
  folderId: string | null;
  createdAt: string;
}

export interface DocumentVersionSummary {
  id: string;
  versionNumber: number;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  origin: string;
  createdAt: string;
}

export interface DocumentFolder {
  id: string;
  parentFolderId: string | null;
  name: string;
  folderType: string;
  isSystem: boolean;
  isActive: boolean;
}
