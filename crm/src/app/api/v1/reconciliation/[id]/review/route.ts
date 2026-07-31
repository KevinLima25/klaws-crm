import { createClient } from "@/lib/supabase/server"
import { extractReconciliationActorContext } from "@/modules/reconciliation/application/auth"
import { apiOk, apiError } from "@/modules/reconciliation/api/http"
import { reviewMatchSchema } from "@/modules/reconciliation/schemas"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = reviewMatchSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    await extractReconciliationActorContext(supabase)

    const { error } = await supabase
      .from("reconciliation_matches")
      .update({ status: parsed.data.status })
      .eq("id", id)

    if (error) throw error

    return apiOk({ reviewed: true })
  } catch (err: unknown) {
    return apiError("REVIEW_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
