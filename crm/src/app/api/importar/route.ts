import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { parseArquivo } from "./parse"

const WEBHOOK_URL =
  process.env.N8N_UPLOAD_WEBHOOK_URL || "http://n8n:5678/webhook/upload-crm"

async function resolveUser() {
  const out = { user_id: "", name: "", cargo: "" }
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return out
    out.user_id = user.id
    out.name = user.user_metadata?.name || user.user_metadata?.full_name || ""
    out.cargo = user.user_metadata?.cargo || ""
    try {
      const admin = createAdminClient()
      const { data: profile } = await admin
        .from("profiles")
        .select("full_name, cargo")
        .eq("id", user.id)
        .maybeSingle()
      if (profile) {
        out.name = profile.full_name || out.name
        out.cargo = profile.cargo || out.cargo
      }
    } catch {
      // profiles pode ainda não ter cargo; mantém o que veio do metadata
    }
  } catch {
    // sessão indisponível: envia sem usuário
  }
  return out
}

export async function POST(req: Request) {
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ success: false, status: "error", message: "Requisição inválida." }, { status: 400 })
  }

  const file = formData.get("file") as File | null
  if (!file || file.size === 0) {
    return NextResponse.json({ success: false, status: "error", message: "Nenhum arquivo enviado." }, { status: 400 })
  }

  const { user_id, name, cargo } = await resolveUser()
  formData.append("user_id", user_id)
  formData.append("usuario", name)
  formData.append("cargo", cargo)

  let response: Response
  try {
    response = await fetch(WEBHOOK_URL, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(120000),
    })
  } catch {
    return NextResponse.json(
      { success: false, status: "error", message: "Não foi possível conectar ao serviço de processamento." },
      { status: 502 }
    )
  }

  let data: Record<string, unknown>
  try {
    data = await response.json()
  } catch {
    return NextResponse.json(
      { success: false, status: "error", message: "Resposta inválida do serviço de processamento." },
      { status: 502 }
    )
  }

  const status = data.status

  if (status === "success") {
    const tipoDetectadoRaw = (data.tipo_detectado as string | undefined) ?? null
    const tipoDetectado = tipoDetectadoRaw ? tipoDetectadoRaw.toLowerCase() : null
    const dataset = tipoDetectado === "vendas" || tipoDetectado === "adimplencia" ? tipoDetectado : null

    if (dataset) {
      const arquivo = await file.arrayBuffer()
      const parseResult = parseArquivo(arquivo, dataset === "vendas" ? "VENDAS" : "ADIMPLENCIA")

      if (parseResult.erros.length > 0) {
        return NextResponse.json(
          {
            success: false,
            status: "validation_error",
            tipo_detectado: dataset.toUpperCase(),
            message: "O dataset anterior foi preservado.",
            errors: parseResult.erros,
          },
          { status: 422 }
        )
      }

      if (parseResult.registros.length === 0) {
        return NextResponse.json(
          {
            success: false,
            status: "validation_error",
            tipo_detectado: dataset.toUpperCase(),
            message: "O dataset anterior foi preservado.",
            errors: [{ linha: 0, campo: "arquivo", mensagem: "Nenhuma linha de dados foi encontrada no arquivo." }],
          },
          { status: 422 }
        )
      }

      const admin = createAdminClient()
      const rpcName = dataset === "vendas" ? "replace_dataset_vendas" : "replace_dataset_adimplencia"
      const { data: rpc, error: rpcError } = await admin
        .rpc(rpcName, { p_registros: parseResult.registros })

      if (rpcError || rpc?.ok !== true) {
        return NextResponse.json(
          {
            success: false,
            status: "validation_error",
            tipo_detectado: dataset.toUpperCase(),
            message: "O dataset anterior foi preservado.",
            errors: [{ linha: 0, campo: "banco", mensagem: rpcError?.message || rpc?.message || "Falha ao gravar o dataset." }],
          },
          { status: 422 }
        )
      }

      return NextResponse.json({
        success: true,
        status: "processed",
        tipo_detectado: dataset.toUpperCase(),
        linhas_recebidas: parseResult.linhasRecebidas,
        linhas_importadas: rpc.importadas,
        linhas_rejeitadas: 0,
        message: "Dados atualizados com sucesso.",
      })
    }

    return NextResponse.json({
      success: true,
      status: "success",
      tipo_detectado: data.tipo_detectado || null,
      arquivo_nome: data.nome_arquivo || file.name,
      storage_path: data.caminho_storage || null,
      id_importacao: data.id_importacao || null,
      message: "Arquivo classificado e importado com sucesso.",
    })
  }

  if (status === "erro" && data.erro === "tipo_nao_detectado") {
    return NextResponse.json({
      success: false,
      status: "unknown",
      tipo_detectado: "DESCONHECIDO",
      message: "Não foi possível identificar o tipo do arquivo.",
    })
  }

  const erro = typeof data.erro === "string" ? data.erro : "Erro no processamento do arquivo."
  return NextResponse.json({ success: false, status: "error", message: erro })
}
