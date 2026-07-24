import type { DocumentProcessingPort } from "../application/contracts"

export class N8nProcessingPort implements DocumentProcessingPort {
  async enqueue(input: {
    documentId: string
    documentVersionId: string
    processingType: string
  }): Promise<{ jobId: string }> {
    // TODO: enfileirar no n8n via webhook
    const crypto = require("node:crypto")
    const jobId = crypto.randomUUID()
    return { jobId }
  }
}
