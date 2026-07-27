import { describe, it, expect } from "vitest"
import { classifyDocument } from "../application/classify-service"

describe("classifyDocument", () => {
  it("classifies PIX comprovante", () => {
    const text = `COMPROVANTE PIX
Valor: R$ 1.500,00
Favorecido: João Silva
CPF do pagador: 123.456.789-00
EndToEndId: E123456789`
    expect(classifyDocument(text, "pix.pdf")).toBe("comprovante_pix")
  })

  it("classifies TED comprovante", () => {
    const text = `COMPROVANTE TED
Valor: R$ 3.200,00
Favorecido: Maria Souza
Banco: 001 - BB
Transferência Eletrônica Disponível (TED)`
    expect(classifyDocument(text, "ted.pdf")).toBe("comprovante_ted")
  })

  it("classifies boleto", () => {
    const text = `BOLETO BANCÁRIO
Beneficiário: Empresa XYZ
Vencimento: 15/08/2026
Valor: R$ 890,00
Código de Barras: 34191.09008 61234`
    expect(classifyDocument(text, "boleto.pdf")).toBe("boleto")
  })

  it("classifies spreadsheet", () => {
    expect(classifyDocument("col1,col2,col3\n1,2,3", "planilha.xlsx")).toBe("planilha")
  })

  it("classifies invalid image", () => {
    expect(classifyDocument("   ", "foto.jpg")).toBe("imagem_invalida")
  })

  it("classifies nota fiscal", () => {
    const text = `NOTA FISCAL ELETRÔNICA
NFe: 431234567890
Emitente: Comércio Ltda
Valor: R$ 5.430,00`
    expect(classifyDocument(text, "nf.pdf")).toBe("nota_fiscal")
  })
})
