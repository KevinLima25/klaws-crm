import { describe, expect, it } from "vitest"
const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "xls", "xlsx", "csv"]
const MAX_FILE_SIZE = 10 * 1024 * 1024

type UploadPhase = "idle" | "file_selected" | "uploading" | "received" | "processing" | "success" | "error"
type UploadErrorType = "network" | "timeout" | "http" | "invalid_response" | "unsupported" | "file_too_large" | "n8n_error" | "unknown"

function validateFile(file: File): UploadErrorType | null {
  const ext = file.name.split(".").pop()?.toLowerCase()
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) return "unsupported"
  if (file.size > MAX_FILE_SIZE) return "file_too_large"
  return null
}

function phaseLabel(phase: UploadPhase): string {
  switch (phase) {
    case "file_selected": return "Arquivo selecionado"
    case "uploading": return "Enviando comprovante..."
    case "received": return "Comprovante recebido. Iniciando análise..."
    case "processing": return "Analisando documento..."
    case "success": return "Comprovante processado com sucesso"
    case "error": return "Erro ao processar comprovante"
    default: return ""
  }
}

function errorMessage(type: UploadErrorType): string {
  switch (type) {
    case "network": return "Falha de rede. Verifique sua conexão."
    case "timeout": return "O servidor não respondeu a tempo. Tente novamente."
    case "http": return "O servidor retornou um erro inesperado."
    case "invalid_response": return "Resposta inválida do servidor."
    case "unsupported": return "Tipo de arquivo não suportado."
    case "file_too_large": return "Arquivo muito grande. O limite é 10 MB."
    case "n8n_error": return "O sistema de análise retornou um erro."
    case "unknown": return "Não foi possível processar o comprovante."
  }
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / (1024 * 1024)).toFixed(1) + " MB"
}

const uploadStateTransitions: Record<UploadPhase, UploadPhase[]> = {
  idle: ["file_selected"],
  file_selected: ["uploading", "error"],
  uploading: ["received", "error"],
  received: ["processing", "error"],
  processing: ["success", "error"],
  success: [],
  error: ["file_selected"],
}

function isValidTransition(from: UploadPhase, to: UploadPhase): boolean {
  return uploadStateTransitions[from]?.includes(to) || false
}

describe("validateFile", () => {
  it("aceita PDF válido", () => {
    const file = new File(["dummy"], "test.pdf", { type: "application/pdf" })
    expect(validateFile(file)).toBeNull()
  })

  it("aceita JPG válido", () => {
    const file = new File(["dummy"], "photo.jpg", { type: "image/jpeg" })
    expect(validateFile(file)).toBeNull()
  })

  it("aceita PNG válido", () => {
    const file = new File(["dummy"], "image.png", { type: "image/png" })
    expect(validateFile(file)).toBeNull()
  })

  it("rejeita arquivo não permitido (.exe)", () => {
    const file = new File(["dummy"], "virus.exe", { type: "application/x-msdownload" })
    expect(validateFile(file)).toBe("unsupported")
  })

  it("rejeita arquivo acima do limite (11MB)", () => {
    const file = new File([new ArrayBuffer(11 * 1024 * 1024)], "big.pdf", { type: "application/pdf" })
    expect(validateFile(file)).toBe("file_too_large")
  })

  it("aceita arquivo no limite exato (10MB)", () => {
    const file = new File([new ArrayBuffer(10 * 1024 * 1024)], "exact.pdf", { type: "application/pdf" })
    expect(validateFile(file)).toBeNull()
  })

  it("aceita arquivo .xlsx", () => {
    const file = new File(["dummy"], "spreadsheet.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    expect(validateFile(file)).toBeNull()
  })

  it("aceita arquivo .csv", () => {
    const file = new File(["a,b,c\n1,2,3"], "data.csv", { type: "text/csv" })
    expect(validateFile(file)).toBeNull()
  })
})

describe("phaseLabel", () => {
  it("retorna label para file_selected", () => {
    expect(phaseLabel("file_selected")).toBe("Arquivo selecionado")
  })

  it("retorna label para uploading", () => {
    expect(phaseLabel("uploading")).toBe("Enviando comprovante...")
  })

  it("retorna label para received", () => {
    expect(phaseLabel("received")).toBe("Comprovante recebido. Iniciando análise...")
  })

  it("retorna label para processing", () => {
    expect(phaseLabel("processing")).toBe("Analisando documento...")
  })

  it("retorna label para success", () => {
    expect(phaseLabel("success")).toBe("Comprovante processado com sucesso")
  })

  it("retorna label para error", () => {
    expect(phaseLabel("error")).toBe("Erro ao processar comprovante")
  })

  it("retorna vazio para idle", () => {
    expect(phaseLabel("idle")).toBe("")
  })
})

describe("errorMessage", () => {
  it("retorna mensagem para network", () => {
    expect(errorMessage("network")).toBe("Falha de rede. Verifique sua conexão.")
  })

  it("retorna mensagem para timeout", () => {
    expect(errorMessage("timeout")).toBe("O servidor não respondeu a tempo. Tente novamente.")
  })

  it("retorna mensagem para http", () => {
    expect(errorMessage("http")).toBe("O servidor retornou um erro inesperado.")
  })

  it("retorna mensagem para invalid_response", () => {
    expect(errorMessage("invalid_response")).toBe("Resposta inválida do servidor.")
  })

  it("retorna mensagem para unsupported", () => {
    expect(errorMessage("unsupported")).toBe("Tipo de arquivo não suportado.")
  })

  it("retorna mensagem para file_too_large", () => {
    expect(errorMessage("file_too_large")).toBe("Arquivo muito grande. O limite é 10 MB.")
  })

  it("retorna mensagem para n8n_error", () => {
    expect(errorMessage("n8n_error")).toBe("O sistema de análise retornou um erro.")
  })

  it("retorna mensagem para unknown", () => {
    expect(errorMessage("unknown")).toBe("Não foi possível processar o comprovante.")
  })
})

describe("formatFileSize", () => {
  it("formata bytes", () => {
    expect(formatFileSize(500)).toBe("500 B")
  })

  it("formata KB", () => {
    expect(formatFileSize(2048)).toBe("2.0 KB")
  })

  it("formata MB", () => {
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB")
  })
})

describe("upload state machine", () => {
  it("transiciona idle → file_selected", () => {
    expect(isValidTransition("idle", "file_selected")).toBe(true)
  })

  it("transiciona file_selected → uploading", () => {
    expect(isValidTransition("file_selected", "uploading")).toBe(true)
  })

  it("transiciona uploading → received", () => {
    expect(isValidTransition("uploading", "received")).toBe(true)
  })

  it("transiciona received → processing", () => {
    expect(isValidTransition("received", "processing")).toBe(true)
  })

  it("transiciona processing → success", () => {
    expect(isValidTransition("processing", "success")).toBe(true)
  })

  it("qualquer fase pode transicionar para error", () => {
    expect(isValidTransition("file_selected", "error")).toBe(true)
    expect(isValidTransition("uploading", "error")).toBe(true)
    expect(isValidTransition("received", "error")).toBe(true)
    expect(isValidTransition("processing", "error")).toBe(true)
  })

  it("error pode transicionar para file_selected (retry)", () => {
    expect(isValidTransition("error", "file_selected")).toBe(true)
  })

  it("success não transiciona para nenhum outro estado", () => {
    expect(isValidTransition("success", "idle")).toBe(false)
    expect(isValidTransition("success", "uploading")).toBe(false)
  })

  it("não permite pular received para success", () => {
    expect(isValidTransition("received", "success")).toBe(false)
  })

  it("não permite pular processing para received", () => {
    expect(isValidTransition("processing", "received")).toBe(false)
  })

  it("não permite dupla submissão: uploading → uploading", () => {
    expect(isValidTransition("uploading", "uploading")).toBe(false)
  })
})
