import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  DocumentRepository,
  DocumentSearchInput,
} from "../application/contracts"
import type { DocumentStatus } from "../types"

export class SupabaseDocumentRepository implements DocumentRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create(input: {
    folderId: string | null
    documentType: string
    title: string
    classification: string | null
    sourceSystem: string
    createdByEmployeeId: string | null
  }) {
    const { data, error } = await this.db
      .from("documents")
      .insert({
        folder_id: input.folderId,
        document_type: input.documentType,
        title: input.title,
        classification: input.classification,
        source_system: input.sourceSystem,
        created_by_employee_id: input.createdByEmployeeId,
      })
      .select("id")
      .single()

    if (error) throw error
    return { documentId: data.id as string }
  }

  async addVersion(input: {
    documentId: string
    fileName: string
    mimeType: string
    sizeBytes: number
    sha256: string
    origin: string
    reason: string | null
    driveFileId: string
    createdByEmployeeId: string | null
  }) {
    const { data: doc } = await this.db
      .from("documents")
      .select("current_version_number, status")
      .eq("id", input.documentId)
      .single()

    if (!doc) throw new Error("DOCUMENT_NOT_FOUND")
    if (doc.status === "deleted") throw new Error("DOCUMENT_ALREADY_DELETED")

    const nextVersion = (doc.current_version_number ?? 0) + 1

    const { data: version, error: verr } = await this.db
      .from("document_versions")
      .insert({
        document_id: input.documentId,
        version_number: nextVersion,
        drive_file_id: input.driveFileId,
        file_name: input.fileName,
        mime_type: input.mimeType,
        size_bytes: input.sizeBytes,
        sha256: input.sha256,
        origin: input.origin,
        reason: input.reason,
        created_by_employee_id: input.createdByEmployeeId,
      })
      .select("id, version_number")
      .single()

    if (verr) throw verr

    await this.db
      .from("documents")
      .update({ current_version_number: nextVersion, status: "active", updated_at: new Date().toISOString() })
      .eq("id", input.documentId)

    return { versionId: version.id as string, versionNumber: version.version_number as number }
  }

  async getById(id: string) {
    const { data, error } = await this.db
      .from("documents")
      .select(`
        *,
        versions:document_versions(*),
        links:document_links(*),
        tags:document_tag_links(*),
        processing:document_processing(*)
      `)
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === "PGRST116") return null
      throw error
    }
    return data
  }

  async getVersion(versionId: string) {
    const { data, error } = await this.db
      .from("document_versions")
      .select("*")
      .eq("id", versionId)
      .single()

    if (error) {
      if (error.code === "PGRST116") return null
      throw error
    }
    return data
  }

  async search(input: DocumentSearchInput) {
    const limit = Math.min(input.limit ?? 50, 200)
    const offset = input.offset ?? 0

    let query = this.db
      .from("documents")
      .select("id, title, document_type, status, current_version_number, folder_id, created_at")

    if (input.title) {
      query = query.ilike("title", `%${input.title}%`)
    }
    if (input.documentType) {
      query = query.eq("document_type", input.documentType)
    }
    if (input.status) {
      query = query.eq("status", input.status)
    }
    if (input.folderId) {
      query = query.eq("folder_id", input.folderId)
    }

    query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1)

    const { data, error } = await query
    if (error) throw error
    if (!data) return []

    return data.map((row: Record<string, unknown>) => ({
      id: row.id,
      title: row.title,
      documentType: row.document_type,
      status: row.status,
      currentVersionNumber: row.current_version_number,
      folderId: row.folder_id,
      createdAt: row.created_at,
    }))
  }

  async updateStatus(input: {
    documentId: string
    status: DocumentStatus
    actorEmployeeId: string | null
  }) {
    const { error } = await this.db
      .from("documents")
      .update({
        status: input.status,
        updated_at: new Date().toISOString(),
        archived_at: input.status === "archived" ? new Date().toISOString() : undefined,
        deleted_at: input.status === "deleted" ? new Date().toISOString() : undefined,
      })
      .eq("id", input.documentId)

    if (error) throw error
  }

  async linkDocument(input: {
    documentId: string
    entityType: string
    entityId: string
    linkType: string
    createdByEmployeeId: string | null
  }) {
    const { data, error } = await this.db
      .from("document_links")
      .insert({
        document_id: input.documentId,
        entity_type: input.entityType,
        entity_id: input.entityId,
        link_type: input.linkType,
        created_by_employee_id: input.createdByEmployeeId,
      })
      .select("id")
      .single()

    if (error) throw error
    return { linkId: data.id as string }
  }

  async unlinkDocument(linkId: string) {
    const { error } = await this.db
      .from("document_links")
      .delete()
      .eq("id", linkId)

    if (error) throw error
  }

  async createShare(input: {
    documentId: string
    shareType: string
    tokenHash: string | null
    expiresAt: string
    createdByEmployeeId: string
  }) {
    const { data, error } = await this.db
      .from("document_shares")
      .insert({
        document_id: input.documentId,
        share_type: input.shareType,
        token_hash: input.tokenHash,
        expires_at: input.expiresAt,
        created_by_employee_id: input.createdByEmployeeId,
      })
      .select("id")
      .single()

    if (error) throw error
    return { shareId: data.id as string }
  }

  async revokeShare(shareId: string) {
    const { error } = await this.db
      .from("document_shares")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", shareId)

    if (error) throw error
  }

  async createProcessing(input: {
    documentId: string
    documentVersionId: string
    processingType: string
    provider: string
    model: string | null
    inputHash: string
  }) {
    const { data, error } = await this.db
      .from("document_processing")
      .insert({
        document_id: input.documentId,
        document_version_id: input.documentVersionId,
        processing_type: input.processingType,
        provider: input.provider,
        model: input.model,
        input_hash: input.inputHash,
      })
      .select("id")
      .single()

    if (error) throw error
    return { processingId: data.id as string }
  }

  async updateProcessing(input: {
    processingId: string
    status: string
    outputJson: unknown | null
    outputDriveFileId: string | null
    confidence: number | null
    costAmount: number | null
    durationMs: number | null
    reviewRequired: boolean
  }) {
    const { error } = await this.db
      .from("document_processing")
      .update({
        status: input.status,
        output_json: input.outputJson,
        output_drive_file_id: input.outputDriveFileId,
        confidence: input.confidence,
        cost_amount: input.costAmount,
        duration_ms: input.durationMs,
        review_required: input.reviewRequired,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.processingId)

    if (error) throw error
  }

  async reviewProcessing(input: {
    processingId: string
    reviewRequired: boolean
    reviewedByEmployeeId: string
  }) {
    const { error } = await this.db
      .from("document_processing")
      .update({
        review_required: input.reviewRequired,
        reviewed_by_employee_id: input.reviewedByEmployeeId,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.processingId)

    if (error) throw error
  }
}
