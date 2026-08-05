"use client"

import { useEffect } from "react"
import { cn } from "@/lib/utils"

interface ConversationEntry {
  id: string
  status: string
  conversation: {
    id: string
    contact_id: string
    status: string
    mode: string
    last_message_at: string
  }
}

interface Props {
  queueId: string | null
  selectedId: string | null
  onSelect(id: string): void
  conversations: ConversationEntry[]
  onConversationsChange(entries: ConversationEntry[]): void
  loading: boolean
  onLoadingChange(loading: boolean): void
  className?: string
}

const statusLabel: Record<string, string> = {
  waiting: "Aguardando",
  called: "Chamando",
  assigned: "Atribuído",
}

export function ConversationList({ queueId, selectedId, onSelect, conversations, onConversationsChange, loading, onLoadingChange, className }: Props) {
  useEffect(() => {
    if (!queueId) {
      onConversationsChange([])
      return
    }
    onLoadingChange(true)
    fetch(`/api/v1/communication/queues/${queueId}/conversations`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) onConversationsChange(res.data)
      })
      .catch(() => {})
      .finally(() => onLoadingChange(false))
  }, [queueId])

  const modeColor = (mode: string) => {
    if (mode === "ai_triage") return "text-emerald-400"
    if (mode === "human") return "text-amber-400"
    if (mode === "closed") return "text-slate-500"
    return "text-slate-400"
  }

  return (
    <section className={cn("border-r border-[#1e2030] bg-[#131520] p-4 flex flex-col gap-2", className)} aria-label="Conversas">
      <h2 className="mb-2 text-sm font-semibold text-slate-300 uppercase tracking-wider">Conversas</h2>
      {!queueId ? (
        <p className="text-xs text-slate-500">Selecione uma fila.</p>
      ) : loading && conversations.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        conversations.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelect(entry.conversation.id)}
            className={cn(
              "w-full rounded-lg px-3 py-3 text-left text-sm transition-all border",
              selectedId === entry.conversation.id
                ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                : "text-slate-300 hover:bg-[#1c1e30] border-transparent hover:border-[#1e2030]"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium truncate">{entry.conversation.contact_id.slice(0, 8)}</span>
              <span className={cn("text-[10px] font-medium uppercase", modeColor(entry.conversation.mode))}>
                {entry.conversation.mode === "ai_triage" ? "IA" : entry.conversation.mode === "human" ? "Humano" : entry.conversation.mode}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              {statusLabel[entry.status] || entry.status}
            </span>
          </button>
        ))
      )}
      {!loading && queueId && conversations.length === 0 && (
        <p className="text-xs text-slate-500">Nenhuma conversa nesta fila.</p>
      )}
    </section>
  )
}
