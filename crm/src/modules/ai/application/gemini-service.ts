import type { AiDocumentContext, AiDocumentResponse, DocumentCategory } from "../types"
import { selectPrompt, getCategoryLabel } from "../domain/prompts"
import { classifyDocument } from "./classify-service"

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ""
const GEMINI_MODEL = "models/gemini-3.6-flash"
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/${GEMINI_MODEL}:generateContent`

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>
    }
    finishReason?: string
  }>
}

export class GeminiService {
  async generateResponse(context: AiDocumentContext): Promise<AiDocumentResponse> {
    const promptFn = selectPrompt(context.documentCategory)
    const systemPrompt = promptFn(context)

    const response = await this.callGemini(systemPrompt, context.userMessage)

    return {
      category: context.documentCategory,
      answer: response,
      confidence: context.ocr.confidence,
      needsHumanReview: context.ocr.confidence < 0.7,
      extractedFields: context.ocr.fields,
    }
  }

  async classifyAndRespond(ocrText: string, fileName: string, fileType: string, fileSize: number, userMessage: string, confidence: number, engine: string): Promise<AiDocumentResponse> {
    const category = classifyDocument(ocrText, fileName)

    const context: AiDocumentContext = {
      documentCategory: category,
      ocr: {
        rawText: ocrText,
        confidence,
        engine,
        fileName,
        fileType,
        fileSize,
      },
      userMessage,
    }

    return this.generateResponse(context)
  }

  private async callGemini(systemPrompt: string, userMessage: string): Promise<string> {
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY não configurada — processamento de IA indisponível no CRM")
    }

    const contents = [
      { role: "user", parts: [{ text: `${systemPrompt}\n\n## MENSAGEM DO USUÁRIO\n${userMessage || "(sem mensagem - apenas documento)"}` }] },
    ]

    const body = {
      contents,
      generationConfig: {
        temperature: 0.3,
        topK: 32,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
      ],
    }

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const err = await response.text().catch(() => "")
      throw new Error(`Gemini API error ${response.status}: ${err.slice(0, 200)}`)
    }

    const data: GeminiResponse = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (!text) {
      const reason = data.candidates?.[0]?.finishReason || "unknown"
      throw new Error(`Gemini returned no text (finishReason: ${reason})`)
    }

    return text
  }

  getCategoryFromText(ocrText: string, fileName: string): DocumentCategory {
    return classifyDocument(ocrText, fileName)
  }

  getCategoryLabel(category: DocumentCategory): string {
    return getCategoryLabel(category)
  }
}

export const geminiService = new GeminiService()
