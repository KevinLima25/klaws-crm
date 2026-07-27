import { geminiService } from "@/modules/ai/application/gemini-service"
import { validateClassifyDocument } from "@/modules/ai/schemas"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = validateClassifyDocument(body)

    if (!validation.valid || !validation.data) {
      return Response.json(
        { error: "VALIDATION_ERROR", details: validation.errors },
        { status: 400 },
      )
    }

    const category = geminiService.getCategoryFromText(
      validation.data.ocrText,
      validation.data.fileName,
    )

    return Response.json({
      category,
      label: geminiService.getCategoryLabel(category),
    })
  } catch (err: unknown) {
    console.error("[AI Classify] Error:", err)
    return Response.json(
      { error: "CLASSIFY_FAILED", message: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    )
  }
}
