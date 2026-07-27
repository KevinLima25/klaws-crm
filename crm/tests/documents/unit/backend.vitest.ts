import { describe, expect, it, vi } from "vitest"
import { CreateDocument, SearchDocuments, UploadDocumentVersion, ArchiveDocument, RestoreDocument } from "@/modules/documents/application/use-cases"
import type { DocumentRepository, DocumentAuthorizationService, DocumentDriveStorage } from "@/modules/documents/application/contracts"

const mockRepo: DocumentRepository = {
  create: vi.fn().mockResolvedValue({ documentId: "doc-1" }),
  addVersion: vi.fn().mockResolvedValue({ versionId: "ver-1", versionNumber: 1 }),
  getById: vi.fn().mockResolvedValue({ id: "doc-1", status: "active", current_version_number: 0 }),
  getVersion: vi.fn(),
  search: vi.fn().mockResolvedValue([]),
  updateStatus: vi.fn().mockResolvedValue(undefined),
  linkDocument: vi.fn(),
  unlinkDocument: vi.fn(),
  createShare: vi.fn(),
  revokeShare: vi.fn(),
  createProcessing: vi.fn(),
  updateProcessing: vi.fn(),
  reviewProcessing: vi.fn(),
}

const mockAuth: DocumentAuthorizationService = {
  assertMayCreateDocument: vi.fn(),
  assertMayReadDocument: vi.fn(),
  assertMayUpdateDocument: vi.fn(),
  assertMayDeleteDocument: vi.fn(),
  assertMayDownload: vi.fn(),
  assertMayProcess: vi.fn(),
  assertMayShare: vi.fn(),
  assertMayReview: vi.fn(),
}

const mockDrive: DocumentDriveStorage = {
  upload: vi.fn().mockResolvedValue({ fileId: "drive-1", sizeBytes: 1024 }),
  download: vi.fn(),
  deleteFile: vi.fn(),
}

describe("CreateDocument", () => {
  it("cria documento com sucesso", async () => {
    const uc = new CreateDocument(mockRepo, mockAuth)
    const result = await uc.execute("emp-1", {
      documentType: "contract",
      title: "Contrato 001",
    })
    expect(result.documentId).toBe("doc-1")
    expect(mockAuth.assertMayCreateDocument).toHaveBeenCalledWith("emp-1")
  })
})

describe("SearchDocuments", () => {
  it("busca documentos", async () => {
    const uc = new SearchDocuments(mockRepo)
    const result = await uc.execute({ title: "contrato" })
    expect(Array.isArray(result)).toBe(true)
  })
})

describe("UploadDocumentVersion", () => {
  it("faz upload de versão", async () => {
    const uc = new UploadDocumentVersion(mockRepo, mockDrive, mockAuth)
    const result = await uc.execute("emp-1", {
      documentId: "doc-1",
      fileName: "contrato.pdf",
      mimeType: "application/pdf",
      bytes: Buffer.from("test"),
      origin: "upload",
    })
    expect(result.versionNumber).toBe(1)
    expect(mockDrive.upload).toHaveBeenCalled()
  })

  it("rejeita documento deletado", async () => {
    const repoDeleted = { ...mockRepo, getById: vi.fn().mockResolvedValue({ id: "doc-1", status: "deleted" }) }
    const uc = new UploadDocumentVersion(repoDeleted, mockDrive, mockAuth)
    await expect(uc.execute("emp-1", {
      documentId: "doc-1",
      fileName: "test.pdf",
      mimeType: "application/pdf",
      bytes: Buffer.from("test"),
      origin: "upload",
    })).rejects.toThrow("DOCUMENT_ALREADY_DELETED")
  })
})

describe("ArchiveDocument", () => {
  it("arquiva documento", async () => {
    const uc = new ArchiveDocument(mockRepo, mockAuth)
    await uc.execute("emp-1", "doc-1")
    expect(mockRepo.updateStatus).toHaveBeenCalledWith({
      documentId: "doc-1",
      status: "archived",
      actorEmployeeId: "emp-1",
    })
  })
})

describe("RestoreDocument", () => {
  it("restaura documento", async () => {
    const uc = new RestoreDocument(mockRepo, mockAuth)
    await uc.execute("emp-1", "doc-1")
    expect(mockRepo.updateStatus).toHaveBeenCalledWith({
      documentId: "doc-1",
      status: "active",
      actorEmployeeId: "emp-1",
    })
  })
})
