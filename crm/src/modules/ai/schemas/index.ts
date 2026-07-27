export function validateProcessDocument(body: unknown): {
  valid: boolean
  errors: string[]
  data?: {
    ocrText: string
    fileName: string
    fileType: string
    fileSize: number
    confidence: number
    engine: string
    userMessage: string
  }
} {
  const errors: string[] = []

  if (!body || typeof body !== "object") {
    return { valid: false, errors: ["Body must be an object"] }
  }

  const b = body as Record<string, unknown>

  if (typeof b.ocrText !== "string" || !b.ocrText) {
    errors.push("ocrText is required and must be a non-empty string")
  }

  if (typeof b.fileName !== "string" || !b.fileName) {
    errors.push("fileName is required and must be a non-empty string")
  }

  const fileType = typeof b.fileType === "string" ? b.fileType : "application/octet-stream"
  const fileSize = typeof b.fileSize === "number" ? b.fileSize : 0
  const confidence = typeof b.confidence === "number" ? b.confidence : 0.5
  const engine = typeof b.engine === "string" ? b.engine : "tesseract"
  const userMessage = typeof b.userMessage === "string" ? b.userMessage : ""

  if (errors.length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    errors: [],
    data: {
      ocrText: b.ocrText as string,
      fileName: b.fileName as string,
      fileType,
      fileSize,
      confidence,
      engine,
      userMessage,
    },
  }
}

export function validateClassifyDocument(body: unknown): {
  valid: boolean
  errors: string[]
  data?: {
    ocrText: string
    fileName: string
  }
} {
  const errors: string[] = []

  if (!body || typeof body !== "object") {
    return { valid: false, errors: ["Body must be an object"] }
  }

  const b = body as Record<string, unknown>

  if (typeof b.ocrText !== "string") {
    errors.push("ocrText is required and must be a string")
  }

  if (typeof b.fileName !== "string" || !b.fileName) {
    errors.push("fileName is required")
  }

  if (errors.length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    errors: [],
    data: {
      ocrText: b.ocrText as string,
      fileName: b.fileName as string,
    },
  }
}
