"use client"

import { useState } from "react"
import { Activity, Info, ListFilter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { QueueSidebar } from "./queue-sidebar"
import { ConversationList } from "./conversation-list"
import { ConversationPanel } from "./conversation-panel"

interface Queue {
  id: string
  code: string
  name: string
  department_id: string
}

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

type SidePanel = "details" | "activities" | "queues"

const sideActions: { id: SidePanel; label: string; icon: typeof Info }[] = [
  { id: "details", label: "Detalhes", icon: Info },
  { id: "activities", label: "Atividades", icon: Activity },
  { id: "queues", label: "Filas", icon: ListFilter },
]

export function CommunicationShell() {
  const [queueId, setQueueId] = useState<string | null>(null)
  const [queues, setQueues] = useState<Queue[]>([])
  const [conversations, setConversations] = useState<ConversationEntry[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [activePanel, setActivePanel] = useState<SidePanel | null>(null)

  const selectedQueue = queues.find((queue) => queue.id === queueId) ?? null
  const selectedConversation = conversations.find((entry) => entry.conversation.id === conversationId) ?? null

  function togglePanel(panel: SidePanel) {
    setActivePanel((current) => current === panel ? null : panel)
  }

  return (
    <main className="flex h-[calc(100vh-4rem)] min-h-[520px] overflow-hidden bg-[#131520]">
      <ConversationList
        queueId={queueId}
        selectedId={conversationId}
        onSelect={setConversationId}
        conversations={conversations}
        onConversationsChange={setConversations}
        loading={loading}
        onLoadingChange={setLoading}
        className="w-[clamp(18rem,28vw,22rem)] shrink-0 overflow-y-auto max-md:w-[42vw] max-sm:w-[38vw] max-sm:px-2"
      />

      <div className="relative flex min-w-0 flex-1">
        <ConversationPanel
          conversationId={conversationId}
          onConversationsChange={(entries: unknown[]) => setConversations(entries as ConversationEntry[])}
          className="min-w-0 flex-1"
        />

        <aside className="flex w-14 shrink-0 flex-col items-center gap-2 border-l border-[#1e2030] bg-[#10121c] px-2 py-3" aria-label="Ações do atendimento">
          {sideActions.map((action) => {
            const Icon = action.icon
            const active = activePanel === action.id
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => togglePanel(action.id)}
                title={action.label}
                aria-label={action.label}
                aria-pressed={active}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl border text-slate-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70",
                  active
                    ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200 shadow-sm shadow-indigo-500/10"
                    : "border-transparent hover:border-[#2a2d45] hover:bg-[#1a1c30] hover:text-slate-100"
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            )
          })}
        </aside>

        {activePanel && (
          <aside className="absolute right-0 top-0 z-20 h-full w-[min(22rem,calc(100vw-3.5rem))] overflow-y-auto border-l border-[#1e2030] bg-[#131520] shadow-2xl shadow-black/30 lg:static lg:w-[clamp(18rem,26vw,22rem)] lg:shrink-0 lg:shadow-none" aria-label={`Painel ${activePanel}`}>
            <PanelHeader title={sideActions.find((action) => action.id === activePanel)?.label ?? "Painel"} onClose={() => setActivePanel(null)} />
            {activePanel === "queues" && (
              <QueueSidebar
                selectedId={queueId}
                onSelect={(id) => {
                  setQueueId(id)
                  setConversationId(null)
                }}
                queues={queues}
                onQueuesChange={setQueues}
                loading={loading}
                onLoadingChange={setLoading}
                className="border-r-0 bg-transparent"
              />
            )}
            {activePanel === "details" && (
              <DetailsPanel selectedQueue={selectedQueue} selectedConversation={selectedConversation} />
            )}
            {activePanel === "activities" && (
              <ActivitiesPanel selectedConversation={selectedConversation} />
            )}
          </aside>
        )}
      </div>
    </main>
  )
}

function PanelHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1e2030] bg-[#131520]/95 px-4 py-3 backdrop-blur">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">{title}</h2>
      <Button type="button" variant="ghost" size="icon" onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Fechar painel">
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}

function DetailsPanel({ selectedQueue, selectedConversation }: { selectedQueue: Queue | null; selectedConversation: ConversationEntry | null }) {
  return (
    <div className="space-y-4 p-4 text-sm">
      <InfoBlock label="Fila atual" value={selectedQueue?.name ?? "Nenhuma fila selecionada"} />
      <InfoBlock label="Código da fila" value={selectedQueue?.code ?? "-"} />
      <InfoBlock label="Conversa ativa" value={selectedConversation?.conversation.contact_id ?? "Nenhuma conversa selecionada"} />
      <InfoBlock label="Status" value={selectedConversation?.conversation.status ?? "-"} />
      <InfoBlock label="Modo" value={selectedConversation?.conversation.mode ?? "-"} />
      <InfoBlock label="Última mensagem" value={selectedConversation?.conversation.last_message_at ? new Date(selectedConversation.conversation.last_message_at).toLocaleString("pt-BR") : "-"} />
    </div>
  )
}

function ActivitiesPanel({ selectedConversation }: { selectedConversation: ConversationEntry | null }) {
  return (
    <div className="space-y-4 p-4 text-sm text-slate-400">
      {selectedConversation ? (
        <>
          <InfoBlock label="Atendimento" value={selectedConversation.id} />
          <InfoBlock label="Estado na fila" value={selectedConversation.status} />
          <p className="rounded-xl border border-dashed border-[#2a2d45] p-4 text-xs text-slate-500">
            Nenhum histórico adicional de atividades está disponível nesta visualização atual.
          </p>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-[#2a2d45] p-4 text-xs text-slate-500">
          Selecione uma conversa para visualizar atividades.
        </p>
      )}
    </div>
  )
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#1e2030] bg-[#1a1c30] p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm text-slate-200">{value}</p>
    </div>
  )
}
