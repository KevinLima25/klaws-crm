import { describe, it, expect } from "vitest"
import { selectPrompt, getCategoryLabel } from "../domain/prompts"
import type { AiDocumentContext } from "../types"

function makeCtx(overrides?: Partial<AiDocumentContext>): AiDocumentContext {
  return {
    documentCategory: "comprovante_pix",
    ocr: {
      rawText: "texto do documento",
      confidence: 0.85,
      engine: "test",
      fileName: "doc.pdf",
      fileType: "application/pdf",
      fileSize: 1024,
    },
    userMessage: "",
    ...overrides,
  }
}

describe("selectPrompt", () => {
  it("returns comprovante_pix prompt", () => {
    const fn = selectPrompt("comprovante_pix")
    const result = fn(makeCtx({ ocr: { rawText: "PIX de R$ 1500", confidence: 0.95, engine: "test", fileName: "pix.pdf", fileType: "application/pdf", fileSize: 512 } }))
    expect(result).toContain("PIX")
    expect(result).toContain("Chave PIX")
    expect(result).toContain("PIX de R$ 1500")
  })

  it("returns comprovante_ted prompt", () => {
    const fn = selectPrompt("comprovante_ted")
    const result = fn(makeCtx({ documentCategory: "comprovante_ted", ocr: { rawText: "TED de R$ 3200", confidence: 0.95, engine: "test", fileName: "ted.pdf", fileType: "application/pdf", fileSize: 512 } }))
    expect(result).toContain("TED")
    expect(result).toContain("Banco/agência/conta")
    expect(result).toContain("TED de R$ 3200")
  })

  it("returns boleto prompt", () => {
    const fn = selectPrompt("boleto")
    const result = fn(makeCtx({ documentCategory: "boleto", ocr: { rawText: "Boleto de R$ 890", confidence: 0.9, engine: "test", fileName: "boleto.pdf", fileType: "application/pdf", fileSize: 512 } }))
    expect(result).toContain("boleto")
    expect(result).toContain("Boleto de R$ 890")
  })

  it("returns contrato prompt", () => {
    const fn = selectPrompt("contrato")
    const result = fn(makeCtx({ documentCategory: "contrato", ocr: { rawText: "Contrato de prestação", confidence: 0.9, engine: "test", fileName: "contrato.pdf", fileType: "application/pdf", fileSize: 1024 } }))
    expect(result).toContain("contrato")
    expect(result).toContain("Contrato de prestação")
  })

  it("returns recibo prompt", () => {
    const fn = selectPrompt("recibo")
    const result = fn(makeCtx({ documentCategory: "recibo", ocr: { rawText: "Recibo de pagamento", confidence: 0.9, engine: "test", fileName: "recibo.pdf", fileType: "application/pdf", fileSize: 512 } }))
    expect(result).toContain("recibo")
    expect(result).toContain("Recibo de pagamento")
  })

  it("returns unknown prompt for unrecognized category (falls back to desconhecido)", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fn = selectPrompt("unknown" as any)
    const result = fn(makeCtx({ documentCategory: "desconhecido", ocr: { rawText: "texto qualquer", confidence: 0.3, engine: "test", fileName: "estranho.txt", fileType: "text/plain", fileSize: 100 } }))
    expect(result).toContain("não foi possível classificar")
    expect(result).toContain("texto qualquer")
  })
})

describe("getCategoryLabel", () => {
  it("returns labels correctly", () => {
    expect(getCategoryLabel("comprovante_pix")).toBe("Comprovante PIX")
    expect(getCategoryLabel("comprovante_ted")).toBe("Comprovante TED")
    expect(getCategoryLabel("boleto")).toBe("Boleto Bancário")
    expect(getCategoryLabel("contrato")).toBe("Contrato")
    expect(getCategoryLabel("desconhecido")).toBe("Desconhecido")
  })
})
