import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = await createClient()
    const repo = new SupabaseDocumentRepository(supabase)

    const reviewRequired = body.confidence != null && body.confidence < 0.7

    await repo.updateProcessing({
      processingId: body.processingId,
      status: body.status ?? "completed",
      outputJson: body.output ?? null,
      outputDriveFileId: body.outputDriveFileId ?? null,
      confidence: body.confidence ?? null,
      costAmount: body.costAmount ?? null,
      durationMs: body.durationMs ?? null,
      reviewRequired,
    })

    return apiOk({ processed: true })
  } catch (err: unknown) {
    return apiError("CALLBACK_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
