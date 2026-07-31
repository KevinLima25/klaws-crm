import { geminiService } from "@/modules/ai/application/gemini-service"
import { validateProcessDocument } from "@/modules/ai/schemas"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = validateProcessDocument(body)

    if (!validation.valid || !validation.data) {
      return Response.json(
        { error: "VALIDATION_ERROR", details: validation.errors },
        { status: 400 },
      )
    }

    const result = await geminiService.classifyAndRespond(
      validation.data.ocrText,
      validation.data.fileName,
      validation.data.fileType,
      validation.data.fileSize,
      validation.data.userMessage,
      validation.data.confidence,
      validation.data.engine,
    )

    const response = {
      text: result.answer,
      category: result.category,
      confidence: result.confidence,
      needsHumanReview: result.needsHumanReview,
      extractedFields: result.extractedFields,
    }

    if (body.conversationId) {
      try {
        const supabase = await createClient()
        await supabase.from("chat_messages").insert({
          conversation_id: body.conversationId,
          user_id: body.userId || null,
          sender: "bot",
          message: result.answer,
          source: "ai_document_processor",
        })
      } catch (dbErr) {
        console.error("[AI Process] Failed to save message:", dbErr)
      }
    }

    return Response.json(response)
  } catch (err: unknown) {
    console.error("[AI Process] Error:", err)
    return Response.json(
      { error: "PROCESS_FAILED", message: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    )
  }
}
