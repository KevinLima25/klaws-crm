"use client"

import { useState, useEffect, useRef } from "react"
import { Send, Phone, User, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
  id: string
  sender_type: string
  message_type: string
  body_text: string | null
  created_at: string
  delivery_status: string
}

interface Conversation {
  id: string
  contact_id: string
  department_id: string | null
  status: string
  mode: string
  opened_at: string
  closed_at: string | null
  last_message_at: string
  version: number
  contact: {
    id: string
    external_contact_id: string
    phone_e164: string | null
    display_name: string | null
  } | null
  messages: Message[]
}

interface Props {
  conversationId: string | null
  onConversationsChange?: (entries: unknown[]) => void
  className?: string
}

export function ConversationPanel({ conversationId, className }: Props) {
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!conversationId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConversation(null)
      return
    }
    setError(null)
    fetch(`/api/v1/communication/conversations/${conversationId}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setConversation(res.data)
        else if (res.error) setError(res.error.message || res.error.code)
      })
      .catch((err) => setError(err.message))
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [conversation?.messages])

  async function handleSend() {
    if (!text.trim() || !conversationId || sending) return
    setSending(true)
    try {
      const res = await fetch(`/api/v1/communication/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({
          idempotencyKey: `${conversationId}-msg-${Date.now()}`,
          type: "text",
          text: text.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error?.message || "Send failed")
      setText("")
      const updated = await fetch(`/api/v1/communication/conversations/${conversationId}`)
        .then((r) => r.json())
      if (updated.data) setConversation(updated.data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSending(false)
    }
  }

  async function handleAssign() {
    if (!conversationId) return
    try {
      const res = await fetch(`/api/v1/communication/conversations/${conversationId}/assign`, {
        method: "POST",
        body: JSON.stringify({
          employeeId: "self",
          idempotencyKey: `${conversationId}-assign-${Date.now()}`,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error?.message || "Assign failed")
      const updated = await fetch(`/api/v1/communication/conversations/${conversationId}`)
        .then((r) => r.json())
      if (updated.data) setConversation(updated.data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  async function handleClose() {
    if (!conversationId) return
    try {
      const res = await fetch(`/api/v1/communication/conversations/${conversationId}/close`, {
        method: "POST",
        body: JSON.stringify({
          reason: "Atendimento encerrado pelo operador",
          classification: "resolvido",
          idempotencyKey: `${conversationId}-close-${Date.now()}`,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error?.message || "Close failed")
      setConversation(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  if (!conversationId) {
    return (
      <section className={className ? `grid place-items-center bg-[#131520] p-6 ${className}` : "grid place-items-center bg-[#131520] p-6"}>
        <p className="text-slate-500 text-sm">Selecione uma conversa para iniciar o atendimento.</p>
      </section>
    )
  }

  if (error && !conversation) {
    return (
      <section className={className ? `flex flex-col items-center justify-center bg-[#131520] p-6 gap-4 ${className}` : "flex flex-col items-center justify-center bg-[#131520] p-6 gap-4"}>
        <p className="text-rose-400 text-sm">{error}</p>
        <Button variant="outline" size="sm" onClick={() => setError(null)}>
          Tentar novamente
        </Button>
      </section>
    )
  }

  if (!conversation) {
    return (
      <section className={className ? `grid place-items-center bg-[#131520] p-6 ${className}` : "grid place-items-center bg-[#131520] p-6"}>
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </section>
    )
  }

  const isClosed = conversation.mode === "closed"
  const displayName = conversation.contact?.display_name || conversation.contact?.phone_e164 || conversation.contact?.external_contact_id?.slice(0, 12) || "Desconhecido"

  return (
    <section className={className ? `flex min-w-0 flex-col bg-[#131520] ${className}` : "flex min-w-0 flex-col bg-[#131520]"}>
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#1e2030] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-200">{displayName}</h1>
            <span className="text-[11px] text-slate-500">
              {conversation.mode === "ai_triage" ? "Triagem IA" : conversation.mode === "human" ? "Atendimento Humano" : "Encerrado"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isClosed && (
            <>
              <Button variant="ghost" size="sm" onClick={handleAssign} className="text-indigo-400 hover:text-indigo-300">
                <Phone className="mr-1 h-3.5 w-3.5" /> Assumir
              </Button>
              <Button variant="ghost" size="sm" onClick={handleClose} className="text-rose-400 hover:text-rose-300">
                <X className="mr-1 h-3.5 w-3.5" /> Encerrar
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {conversation.messages.length === 0 && (
          <p className="text-center text-sm text-slate-500">Nenhuma mensagem ainda.</p>
        )}
        {conversation.messages.map((msg) => {
          const isEmployee = msg.sender_type === "employee"
          const isSystem = msg.sender_type === "system"
          return (
            <div
              key={msg.id}
              className={`flex ${isEmployee ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${
                  isSystem
                    ? "bg-slate-800/50 text-slate-400 italic text-center text-xs w-full max-w-full"
                    : isEmployee
                      ? "bg-indigo-500/20 text-indigo-200"
                      : "bg-[#1c1e30] text-slate-200"
                }`}
              >
                <p>{msg.body_text || `[${msg.message_type}]`}</p>
                <span className="mt-1 block text-[10px] text-slate-500">
                  {new Date(msg.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  {msg.delivery_status && msg.delivery_status !== "pending" && (
                    <span className="ml-1">· {msg.delivery_status}</span>
                  )}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      {!isClosed && (
        <footer className="border-t border-[#1e2030] p-3">
          <div className="flex items-center gap-2">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              placeholder="Digite sua mensagem..."
              className="flex-1 bg-[#1c1e30] border-[#1e2030] text-slate-200 placeholder:text-slate-500"
            />
            <Button onClick={handleSend} disabled={!text.trim() || sending} size="icon" className="bg-indigo-500 hover:bg-indigo-600">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
        </footer>
      )}
    </section>
  )
}
