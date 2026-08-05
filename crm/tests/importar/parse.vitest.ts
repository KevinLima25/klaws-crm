import { describe, it, expect } from "vitest"
import fs from "fs"
import path from "path"
import { parseArquivo } from "@/app/api/importar/parse"

const samples = "C:/KLAWS/tools/rc002/samples"

describe("parseArquivo", () => {
  it("parseia VENDAS e aplica serialOffset", () => {
    const buf = fs.readFileSync(path.join(samples, "vendas.xlsx"))
    const r = parseArquivo(buf, "VENDAS")
    expect(r.erros).toEqual([])
    expect(r.linhasRecebidas).toBeGreaterThan(0)
    const first = r.registros[0]
    expect(first.promotor_vendas).toBe("PATRICIA KELLY DE OLIVEIRA")
    expect(first.prospeccoes).toBe("100")
    expect(first.media_vendas_por_dia).toBe("7.241379310344827")
    expect(first.qualidade_cadastral).toBe("0.08571428571428572")
    expect(first.homologados_totais).toBe("55")
  })

  it("parseia ADIMPLENCIA, serialOffset nas datas e Grupo com espaco", () => {
    const buf = fs.readFileSync(path.join(samples, "adimplencia.xlsx"))
    const r = parseArquivo(buf, "ADIMPLENCIA")
    expect(r.erros).toEqual([])
    expect(r.linhasRecebidas).toBeGreaterThan(0)
    const first = r.registros[0]
    expect(first.referencia).toBe("2026/07")
    expect(first.data_baixa).toBe("2026-06-30")
    expect(first.data_filiacao).toBe("2025-03-11")
    expect(first.regional).toBe("INTERIOR")
    expect(first.matricula).toBe("SP599001490")
    expect(first.grupo).toBe("Novos Rejeitados")
    expect(first.mensalidades).toBe("1")
    expect(first.valor_gerado).toBe("35")
  })
})