export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    const uploadedFiles = formData.getAll("files") as globalThis.File[]
    const tamanhoReal = uploadedFiles[0]?.size ?? 0

    const n8nUrl = process.env.N8N_INTERNAL_URL || "http://n8n:5678/webhook/crm-chat"
    const response = await fetch(n8nUrl, { method: "POST", body: formData })
    const data = await response.json()

    // Só processa como OCR se o texto contiver marcadores reais de comprovante
    const isOCRResponse = data.text && typeof data.text === "string" && 
      (data.text.includes("Arquivo:") || data.text.includes("Valor identificado:") || 
       data.text.includes("Data:") || data.text.includes("Recebedor:"))

    if (isOCRResponse) {
      const text = data.text

      const arquivoMatch = text.match(/Arquivo:\s*([^\n]+)/)
      const arquivo = arquivoMatch ? arquivoMatch[1].trim() : "comprovante"

      const valorMatch = text.match(/Valor identificado:\s*([^\n]+)/)
      const valor = valorMatch ? valorMatch[1].trim() : undefined

      const dataMatch = text.match(/Data:\s*([^\n]+)/)
      const dataTexto = dataMatch ? dataMatch[1].trim() : undefined

      const recebedorMatch = text.match(/Recebedor:\s*([^\n]+)/)
      const recebedor = recebedorMatch ? recebedorMatch[1].trim() : undefined

      // Extrair usuário/atendente da resposta do n8n
      const usuario = data.usuario || data.name || undefined
      const cargo = data.cargo || undefined

      const isSuccess = text.includes("analisado(s) com sucesso") || text.includes("processado com sucesso")
      const isError = text.includes("falha") || text.includes("erro") || text.includes("Falha")
      const needsReview = text.includes("confer") || text.includes("conferência")

      let valido: boolean | undefined
      if (isSuccess) valido = true
      else if (isError) valido = false
      else if (needsReview) valido = false

      const status = isSuccess ? "success" : isError ? "error" : needsReview ? "manual_review" : "processing"

      const file = {
        arquivo,
        tipo: uploadedFiles[0]?.type || "image/jpeg",
        tamanho: tamanhoReal,
        valor,
        data: dataTexto,
        recebedor,
        usuario,
        cargo,
        valido,
        texto: text,
      }

      return Response.json({
        type: "receipt_ocr",
        status,
        text,
        files: [file],
      }, { status: response.status })
    }

    return Response.json(data, { status: response.status })
  } catch (err) {
    return Response.json({ error: "Desculpe, estou tendo dificuldades para me conectar agora." }, { status: 502 })
  }
}