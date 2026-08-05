import * as XLSX from "xlsx"

export interface LinhaErro {
  linha: number
  campo: string
  mensagem: string
}

export interface ResultadoParse {
  tipo: "VENDAS" | "ADIMPLENCIA" | null
  linhasRecebidas: number
  registros: Record<string, string>[]
  erros: LinhaErro[]
}

const HEADER_VENDAS: Record<string, string> = {
  "Promotor Vendas": "promotor_vendas",
  "Prospecções": "prospeccoes",
  "Refiliações": "refiliacoes",
  "Vendas": "vendas",
  "Média Vendas por dia": "media_vendas_por_dia",
  "(%) Qualidade Cadastral": "qualidade_cadastral",
  "APP Baixados": "app_baixados",
  "(%) de APP Baixado": "perc_app_baixado",
  "Homologados até M1": "homologados_m1",
  "Homologados até M2": "homologados_m2",
  "Homologados totais": "homologados_totais",
  "Não Homologados": "nao_homologados",
}

const HEADER_ADIMPLENCIA: Record<string, string> = {
  "Referência": "referencia",
  "Data da baixa": "data_baixa",
  "Regional": "regional",
  "Franquia": "franquia",
  "Matrícula": "matricula",
  "Data de filiação": "data_filiacao",
  "E-mail": "email",
  "Celular": "celular",
  "Homologado": "homologado",
  "Forma de pagamento do contrato": "forma_pagamento",
  "Alterou contrato": "alterou_contrato",
  "Mensalidades": "mensalidades",
  "Valor gerado": "valor_gerado",
  "Promotor vendas": "promotor_vendas",
  "Usuário baixa": "usuario_baixa",
  "Recorrência": "recorrencia",
  "Link conciliador": "link_conciliador",
  "Frequência baixa 3C": "frequencia_baixa",
  "Prev. Desf. Massa": "prev_desf_massa",
  "Grupo": "grupo",
}

interface Campo {
  campo: string
  tipo: "text" | "int" | "num" | "date"
}

const CAMPOS_VENDAS: Campo[] = [
  { campo: "promotor_vendas", tipo: "text" },
  { campo: "prospeccoes", tipo: "int" },
  { campo: "refiliacoes", tipo: "int" },
  { campo: "vendas", tipo: "int" },
  { campo: "media_vendas_por_dia", tipo: "num" },
  { campo: "qualidade_cadastral", tipo: "num" },
  { campo: "app_baixados", tipo: "int" },
  { campo: "perc_app_baixado", tipo: "num" },
  { campo: "homologados_m1", tipo: "int" },
  { campo: "homologados_m2", tipo: "int" },
  { campo: "homologados_totais", tipo: "int" },
  { campo: "nao_homologados", tipo: "int" },
]

const CAMPOS_ADIMPLENCIA: Campo[] = [
  { campo: "referencia", tipo: "text" },
  { campo: "data_baixa", tipo: "date" },
  { campo: "regional", tipo: "text" },
  { campo: "franquia", tipo: "text" },
  { campo: "matricula", tipo: "text" },
  { campo: "data_filiacao", tipo: "date" },
  { campo: "email", tipo: "text" },
  { campo: "celular", tipo: "text" },
  { campo: "homologado", tipo: "text" },
  { campo: "forma_pagamento", tipo: "text" },
  { campo: "alterou_contrato", tipo: "text" },
  { campo: "mensalidades", tipo: "int" },
  { campo: "valor_gerado", tipo: "num" },
  { campo: "promotor_vendas", tipo: "text" },
  { campo: "usuario_baixa", tipo: "text" },
  { campo: "recorrencia", tipo: "text" },
  { campo: "link_conciliador", tipo: "text" },
  { campo: "frequencia_baixa", tipo: "text" },
  { campo: "prev_desf_massa", tipo: "text" },
  { campo: "grupo", tipo: "text" },
]

const SERIAL_EPOCH_OFFSET_DAYS = 25570

function serialToISO(serial: number): string {
  const ms = Math.round((serial - SERIAL_EPOCH_OFFSET_DAYS) * 86400000)
  return new Date(ms).toISOString().slice(0, 10)
}

export function parseArquivo(
  buf: ArrayBuffer | Uint8Array,
  tipo: "VENDAS" | "ADIMPLENCIA"
): ResultadoParse {
  const wb = XLSX.read(buf, { cellDates: false, raw: true })
  const ws = wb.Sheets[wb.SheetNames[0]]
  if (!ws) return { tipo, linhasRecebidas: 0, registros: [], erros: [] }

  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" }) as unknown[][]
  if (aoa.length < 2) return { tipo, linhasRecebidas: 0, registros: [], erros: [] }

  const headers: string[] = (aoa[0] ?? []).map((h) => String(h ?? "").trim())
  const map = tipo === "VENDAS" ? HEADER_VENDAS : HEADER_ADIMPLENCIA
  const campos = tipo === "VENDAS" ? CAMPOS_VENDAS : CAMPOS_ADIMPLENCIA

  const colForCampo: Record<string, number> = {}
  for (let c = 0; c < headers.length; c++) {
    const campo = map[headers[c]]
    if (campo && colForCampo[campo] === undefined) colForCampo[campo] = c
  }

  const linhas = aoa.slice(1).filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""))
  const registros: Record<string, string>[] = []
  const erros: LinhaErro[] = []

  linhas.forEach((row, i) => {
    const num = i + 2
    const registro: Record<string, string> = {}
    let registroInvalido = false

    for (const c of campos) {
      const colIdx = colForCampo[c.campo]
      const raw = colIdx === undefined ? "" : row[colIdx]
      if (raw === "" || raw === null || raw === undefined) {
        registro[c.campo] = ""
        continue
      }

      if (c.tipo === "date") {
        if (typeof raw === "number") {
          registro[c.campo] = serialToISO(raw)
        } else if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
          registro[c.campo] = raw.toISOString().slice(0, 10)
        } else {
          const s = String(raw).trim()
          const iso = /^\d{4}-\d{2}-\d{2}$/.test(s)
            ? s
            : new Date(s).toISOString().slice(0, 10)
          registro[c.campo] = iso
        }
        continue
      }

      if (c.tipo !== "text") {
        const s = String(raw).trim().replace(",", ".")
        const n = Number(s)
        if (Number.isNaN(n)) {
          erros.push({ linha: num, campo: c.campo, mensagem: `"${String(raw).trim()}" não é um número válido.` })
          registroInvalido = true
          continue
        }
        registro[c.campo] = String(n)
        continue
      }

      registro[c.campo] = String(raw).trim()
    }

    if (!registroInvalido) registros.push(registro)
  })

  return { tipo, linhasRecebidas: linhas.length, registros, erros }
}
