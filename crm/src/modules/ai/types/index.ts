export type DocumentCategory =
  | "comprovante_pix"
  | "comprovante_ted"
  | "comprovante_doc"
  | "boleto"
  | "planilha"
  | "contrato"
  | "recibo"
  | "nota_fiscal"
  | "imagem_invalida"
  | "texto_generico"
  | "desconhecido"

export interface OcrResult {
  rawText: string
  confidence: number
  engine: string
  fields?: Record<string, string>
  fileName: string
  fileType: string
  fileSize: number
}

export interface AiDocumentContext {
  documentCategory: DocumentCategory
  ocr: OcrResult
  userMessage: string
  conversationHistory?: Array<{ sender: string; message: string }>
}

export interface AiDocumentResponse {
  category: DocumentCategory
  answer: string
  confidence: number
  needsHumanReview: boolean
  extractedFields?: Record<string, string>
}

export type PromptTemplate = (context: AiDocumentContext) => string
