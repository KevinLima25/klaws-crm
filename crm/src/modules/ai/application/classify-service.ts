import type { DocumentCategory } from "../types"

const PIX_KEYWORDS = [
  "pix", "transferência pix", "transferencia pix", "chave pix",
  "endtoendid", "end to end id", "cpf do pagador", "cpf do recebedor",
]

const TED_KEYWORDS = [
  "ted", "transferência eletrônica", "transferencia eletronica",
  "comprovante ted", "doc/ted", "câmara de compensação", "camara de compensacao",
  "str", "sistema de transferência de reservas",
]

const DOC_KEYWORDS = [
  "comprovante doc", "doc ", " crédito em conta",
  "documento de crédito", "documento de credito",
]

const BOLETO_KEYWORDS = [
  "boleto", "código de barras", "codigo de barras", "linha digitável",
  "linha digitavel", "beneficiário", "beneficiario", "nosso número",
  "nosso numero", "vencimento",
]

const NOTA_FISCAL_KEYWORDS = [
  "nota fiscal", "nf-e", "nfe", "nota fiscal eletrônica",
  "danfe", "nfce", "cupom fiscal",
]

const CONTRATO_KEYWORDS = [
  "contrato", "instrumento particular", "termo de", "cláusula", "clausula",
]

function countKeywordMatches(text: string, keywords: string[]): number {
  const lower = text.toLowerCase()
  return keywords.filter((kw) => lower.includes(kw)).length
}

export function classifyDocument(ocrText: string, fileName: string): DocumentCategory {
  const lower = ocrText.toLowerCase()
  const ext = fileName.split(".").pop()?.toLowerCase() || ""

  const pixScore = countKeywordMatches(lower, PIX_KEYWORDS)
  const tedScore = countKeywordMatches(lower, TED_KEYWORDS)
  const docScore = countKeywordMatches(lower, DOC_KEYWORDS)
  const boletoScore = countKeywordMatches(lower, BOLETO_KEYWORDS)
  const nfScore = countKeywordMatches(lower, NOTA_FISCAL_KEYWORDS)
  const contratoScore = countKeywordMatches(lower, CONTRATO_KEYWORDS)

  const hasNumbers = /\d/.test(ocrText)
  const hasCurrency = /[R$\d,.]/.test(lower)
  const isSpreadsheet = ["xls", "xlsx", "csv"].includes(ext)
  // const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext)
  // const isPdf = ext === "pdf"

  if (isSpreadsheet) return "planilha"

  if (pixScore >= 2) return "comprovante_pix"
  if (tedScore >= 2) return "comprovante_ted"
  if (docScore >= 2) return "comprovante_doc"

  if (boletoScore >= 2) return "boleto"
  if (nfScore >= 2) return "nota_fiscal"
  if (contratoScore >= 2) return "contrato"

  if (!ocrText.trim() || ocrText.trim().length < 10) {
    return "imagem_invalida"
  }

  if (hasNumbers || hasCurrency) {
    if (tedScore >= 1) return "comprovante_ted"
    if (docScore >= 1) return "comprovante_doc"
    return "comprovante_pix"
  }

  return "desconhecido"
}
