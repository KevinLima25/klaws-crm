"use client"

import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import {
  Send,
  Bot,
  User,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  Bell,
  HelpCircle,
  Paperclip,
  X,
  FileText,
  Image,
} from "lucide-react"
import { ReceiptCard, ReceiptFile } from "./chat/ReceiptCard"

type ReceiptResponse = {
  type: string
  status: "received" | "processing" | "success" | "manual_review" | "error"
  text: string
  files: ReceiptFile[]
}

type Message = {
  id: string
  sender: "user" | "bot"
  message: string
  created_at: string
  type?: string
  status?: "received" | "processing" | "success" | "manual_review" | "error"
  files?: {
    arquivo: string
    tipo: string
    tamanho: number
    valor?: string
    data?: string
    recebedor?: string
    usuario?: string
    cargo?: string
    valido?: boolean
    texto?: string
  }[]
  data?: unknown
  isTemp?: boolean
}

interface PendingFile {
  file: File
  preview: string
  status: "pending" | "uploading" | "sent"
}

const ACCEPTED_TYPES = ".pdf,.jpg,.jpeg,.png,.xls,.xlsx,.csv"

function getFileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase()
  if (["jpg", "jpeg", "png"].includes(ext || "")) return <Image className="h-4 w-4" />
  return <FileText className="h-4 w-4" />
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / (1024 * 1024)).toFixed(1) + " MB"
}

export function ChatInterfaceV2() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [userName, setUserName] = useState<string>("")
  const [userCargo, setUserCargo] = useState("")
  const [activeTab, setActiveTab] = useState<"all" | "unread" | "scheduled">("all")
  const [selectedFiles, setSelectedFiles] = useState<PendingFile[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserId(data.user.id)
        setUserName(data.user.user_metadata?.name || data.user.email?.split('@')[0] || "")
        setUserCargo(data.user.user_metadata?.cargo || "")
        const supabase2 = createClient()
        const { data: msgs } = await supabase2
          .from("chat_messages")
          .select("*")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: true })
          .limit(100)
        if (msgs) {
          // Transform DB messages: extract files and status from data column
          const transformed = msgs.map((m: any) => {
            if (m.type === "receipt_ocr" && m.data && typeof m.data === "object") {
              const d = m.data as { status?: string; files?: any[] }
              return {
                ...m,
                status: d.status,
                files: d.files,
              }
            }
            return m
          })
          setMessages(transformed)
        }
      }
    })
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    setSelectedFiles((prev) => [...prev, ...files.map(f => ({
      file: f,
      preview: URL.createObjectURL(f),
      status: "pending" as const
    }))].slice(0, 5))
    if (e.target) e.target.value = ""
  }

  function removeFile(index: number) {
    setSelectedFiles((prev) => {
      const removed = prev[index]
      URL.revokeObjectURL(removed.preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if ((!input.trim() && selectedFiles.length === 0) || !userId) return

    const text = input.trim()
    setInput("")
    const filesToSend = [...selectedFiles]
    setSelectedFiles([])
    setLoading(true)

    const supabase = createClient()

    // Save user message with file previews
    const userMessageContent = text || (filesToSend.length > 0 ? filesToSend.map(f => f.file.name).join(", ") : "")
    const { data: userMsg } = await supabase
      .from("chat_messages")
      .insert({
        user_id: userId,
        sender: "user",
        message: userMessageContent,
        source: "web_crm",
      })
      .select()
      .single()

    if (userMsg) {
      setMessages((prev) => [...prev, userMsg])
    }

    // If files, show immediate local preview with "recebido" status
    if (filesToSend.length > 0) {
      toast({
        title: "Comprovante recebido",
        description: "Iniciando análise...",
        variant: "warning",
        duration: 3000,
      })
    }

    try {
      const formData = new FormData()
      formData.append("user_id", userId)
      formData.append("name", userName)
      formData.append("cargo", userCargo)
      formData.append("message", text)
      formData.append("source", "web_crm")
      for (const pf of filesToSend) {
        formData.append("files", pf.file)
      }

      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 90000)

      // Optimistic bot message with "received" status
      if (filesToSend.length > 0) {
        const optimisticId = `temp-${Date.now()}`
        const optimisticMsg: Message = {
          id: optimisticId,
          sender: "bot",
          message: "",
          created_at: new Date().toISOString(),
          type: "receipt_ocr",
          status: "received",
          data: {
            type: "receipt_ocr",
            status: "received",
            text: "Comprovante recebido. Iniciando análise...",
            files: [{
              arquivo: filesToSend[0]?.file.name || "comprovante",
              tipo: filesToSend[0]?.file.type || "image/jpeg",
              tamanho: filesToSend[0]?.file.size || 0,
              valor: undefined,
              data: undefined,
              recebedor: undefined,
              valido: undefined,
              texto: "Comprovante recebido. Iniciando análise...",
            }],
          },
        }
        setMessages((prev) => [...prev, optimisticMsg])

        // Update to "processing" status after fetch starts - use setTimeout to allow render
        setTimeout(() => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === optimisticId
                ? {
                    ...m,
                    status: "processing",
                    data: {
                      ...(m.data as Record<string, unknown>),
                      status: "processing",
                      text: "Analisando comprovante...",
                      files: [{ ...(m.files?.[0] as ReceiptFile | undefined), texto: "Analisando comprovante..." }],
                    },
                  }
                : m
            )
          )
          toast({
            title: "Analisando comprovante...",
            description: "OCR em andamento",
            variant: "info",
            duration: 3000,
          })
        }, 50)

        const response = await fetch(process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL!, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        })

        clearTimeout(timeout)

        let botReply = ""
        let botData: unknown = null
        try {
          const data = await response.json()
          botData = data
          botReply = data.text || data.output || data.resposta || ""
        } catch {
          botReply = await response.text()
        }

        const files = (botData as ReceiptResponse)?.files
        const isReceipt = (botData as ReceiptResponse)?.type === "receipt_ocr" && files?.length > 0
        const status = (botData as ReceiptResponse)?.status
        const isSuccess = status === "success"
        const isError = status === "error"

        if (isSuccess) {
          toast({
            title: "Comprovante processado com sucesso",
            description: "Análise concluída com sucesso",
            variant: "success",
            duration: 4000,
          })
        } else if (status === "manual_review") {
          toast({
            title: "Conferência manual necessária",
            description: "Algumas informações precisam de conferência manual",
            variant: "warning",
            duration: 5000,
          })
        } else if (isError) {
          toast({
            title: "Falha ao processar o comprovante",
            description: "Não foi possível analisar o comprovante",
            variant: "destructive",
            duration: 5000,
          })
        }

        // Persist real message
        const { data: botMsg } = await supabase
          .from("chat_messages")
          .insert({
            user_id: userId,
            sender: "bot",
            message: botReply,
            type: isReceipt ? "receipt_ocr" : undefined,
            data: botData,
            source: "web_crm",
          })
          .select()
          .single()

        // Replace optimistic with real message
        if (botMsg) {
          // Transform DB message to include files and status at top level
          const transformedMsg = botMsg.type === "receipt_ocr" && botMsg.data && typeof botMsg.data === "object"
            ? {
                ...botMsg,
                status: (botMsg.data as any).status,
                files: (botMsg.data as any).files,
              }
            : botMsg

          setMessages((prev) =>
            prev.map((m) => (m.id === optimisticId ? transformedMsg : m))
          )
        }
      } else {
        const response = await fetch(process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL!, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        })

        clearTimeout(timeout)

        let botReply = ""
        let botData: unknown = null
        try {
          const data = await response.json()
          botData = data
          botReply = data.text || data.output || data.resposta || ""
        } catch {
          botReply = await response.text()
        }

        // Persist real message
        const { data: botMsg } = await supabase
          .from("chat_messages")
          .insert({
            user_id: userId,
            sender: "bot",
            message: botReply,
            type: undefined,
            data: botData,
            source: "web_crm",
          })
          .select()
          .single()

        if (botMsg) {
          setMessages((prev) => [...prev, botMsg])
        }
      }
    } catch (err) {
      console.error("Send error:", err)
      toast({
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor. Tente novamente.",
        variant: "destructive",
        duration: 5000,
      })
      
      const { data: errMsg } = await supabase
        .from("chat_messages")
        .insert({
          user_id: userId,
          sender: "bot",
          message: "Desculpe, estou tendo dificuldades para me conectar agora. Por favor, tente novamente mais tarde.",
          source: "web_crm",
        })
        .select()
        .single()

      if (errMsg) {
        setMessages((prev) => [...prev, errMsg])
      }
    }

    setLoading(false)
  }

  return (
    <div className="flex h-full flex-col bg-[#f8f9fc] font-sans">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Conversas</h1>
          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-medium">Ativo</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-lg">
            <Bell className="h-4.5 w-4.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-lg">
            <HelpCircle className="h-4.5 w-4.5" />
          </Button>
          <Button className="h-9 gap-1.5 bg-[#10b981] hover:bg-[#0e9f6e] text-white rounded-lg px-3.5 text-xs font-semibold shadow-sm shadow-emerald-500/10">
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Nova Conversa
          </Button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 bg-white px-6 py-1 gap-4">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab("all")}
            className={`py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
              activeTab === "all"
                ? "border-[#10b981] text-[#10b981]"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Todas as mensagens
          </button>
          <button
            onClick={() => setActiveTab("unread")}
            className={`py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
              activeTab === "unread"
                ? "border-[#10b981] text-[#10b981]"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Não respondidas
          </button>
          <button
            onClick={() => setActiveTab("scheduled")}
            className={`py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
              activeTab === "scheduled"
                ? "border-[#10b981] text-[#10b981]"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Agendamentos
          </button>
        </div>

        <div className="flex items-center gap-2 pb-2 md:pb-0">
          <div className="relative w-60">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Pesquisar..."
              className="h-9 pl-9 pr-4 rounded-lg border-slate-200 bg-slate-50/50 text-xs focus-visible:ring-1 focus-visible:ring-slate-300 focus-visible:border-slate-300"
            />
          </div>
          <Button variant="outline" className="h-9 border-slate-200 text-slate-600 gap-1.5 px-3 text-xs rounded-lg hover:bg-slate-50">
            <ArrowUpDown className="h-3.5 w-3.5" />
            Ordenar
          </Button>
          <Button variant="outline" className="h-9 border-slate-200 text-slate-600 gap-1.5 px-3 text-xs rounded-lg hover:bg-slate-50">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 px-8 py-6">
        <div className="space-y-6 max-w-4xl mx-auto">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-[#10b981] flex items-center justify-center shadow-sm">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-700">Nenhuma mensagem ainda</p>
                <p className="text-xs text-slate-400">Envie arquivos ou texto abaixo para iniciar.</p>
              </div>
            </div>
          )}

          {messages.map((msg) => {
            const isReceipt = msg.type === "receipt_ocr"
            const status = msg.status
            const files = msg.files

            return (
              <div
                key={msg.id}
                className={`flex gap-3.5 items-end ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "bot" && (
                  <Avatar className="h-8.5 w-8.5 border border-slate-100 shadow-sm">
                    <AvatarFallback className="bg-gradient-to-tr from-emerald-400 to-teal-500 text-white">
                      <Bot className="h-4.5 w-4.5" />
                    </AvatarFallback>
                  </Avatar>
                )}

                <div
                  className={`group relative rounded-2xl px-4.5 py-3 text-sm leading-relaxed shadow-sm transition-all duration-200 ${
                    msg.sender === "user"
                      ? "bg-[#1f2136] text-white rounded-br-none"
                      : "bg-white text-slate-700 rounded-bl-none border border-slate-100"
                  }`}
                >
                  {isReceipt && msg.sender === "bot" && files ? (
                    <ReceiptCard
                      status={status || "processing"}
                      files={files.map(f => ({
                        fileName: f.arquivo,
                        fileSize: f.tamanho || 0,
                        amount: f.valor,
                        date: f.data,
                        receiver: f.recebedor,
                        usuario: f.usuario,
                        cargo: f.cargo,
                        valid: f.valido,
                      }))}
                      timestamp={msg.created_at}
                    />
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.message}</div>
                  )}
                  <span className={`block text-[10px] mt-1.5 font-medium ${
                    msg.sender === "user" ? "text-slate-400 text-right" : "text-slate-400"
                  }`}>
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {msg.sender === "user" && (
                  <Avatar className="h-8.5 w-8.5 border border-slate-100 shadow-sm">
                    <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white">
                      <User className="h-4.5 w-4.5" />
                    </AvatarFallback>
                  </Avatar>
                )}
</div>
          )}
        )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <footer className="border-t border-slate-200 bg-white">
        {selectedFiles.length > 0 && (
          <div className="px-6 pt-3 pb-1 flex flex-wrap gap-2">
            {selectedFiles.map((pf, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-1.5 text-xs text-slate-700 border border-slate-200"
              >
                {getFileIcon(pf.file.name)}
                <span className="max-w-[140px] truncate">{pf.file.name}</span>
                <span className="text-slate-400">({formatFileSize(pf.file.size)})</span>
                <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-rose-500 ml-1">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
))}
          </div>
        )}

        <div className="p-4.5">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSend} className="flex gap-3 items-end">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_TYPES}
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="h-12 w-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 border border-slate-200 active:scale-95 transition-all duration-150"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </Button>
              <Input
                placeholder="Digite sua mensagem..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 h-12 px-5 rounded-xl border-slate-200 bg-slate-50/50 text-sm focus-visible:ring-2 focus-visible:ring-[#10b981]/30 focus-visible:border-[#10b981] placeholder-slate-400"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || (!input.trim() && selectedFiles.length === 0)}
                className="h-12 w-12 rounded-xl bg-[#10b981] hover:bg-[#0e9f6e] text-white shadow-md shadow-emerald-500/10 active:scale-95 transition-all duration-150"
              >
                <Send className="h-4.5 w-4.5" />
              </Button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  )
}