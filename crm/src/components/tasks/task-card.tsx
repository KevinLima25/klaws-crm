"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Clock3, FileText, Paperclip, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskStatusBadge } from "./task-status-badge"
import type { Task } from "./types"

const formatDate = (value?: string) => value ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "-"

function getTimeLeft(dueAt: string | undefined, nowMs: number | null) {
  if (!dueAt || nowMs === null) return null
  const diff = new Date(dueAt).getTime() - nowMs
  const hours = Math.ceil(Math.abs(diff) / (1000 * 60 * 60))
  if (diff < 0) return { label: `${hours}h vencido`, tone: "danger" as const }
  if (hours <= 8) return { label: `${hours}h restantes`, tone: "warning" as const }
  return { label: `${hours}h restantes`, tone: "safe" as const }
}

type Props = {
  task: Task
  onOpen: (task: Task) => void
}

export function TaskCard({ task, onOpen }: Props) {
  const [nowMs, setNowMs] = useState<number | null>(null)
  const timeLeft = getTimeLeft(task.dueAt, nowMs)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setNowMs(Date.now()), 0)
    return () => window.clearTimeout(timeoutId)
  }, [])

  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className="w-full rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4 text-left shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:border-indigo-400/40 hover:bg-[#151827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
      aria-label={`Abrir detalhes da tarefa ${task.title}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold text-white">{task.title}</p>
          <p className="mt-1 text-xs text-slate-500">Criada em {formatDate(task.createdAt)}</p>
        </div>
        {task.attachments.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1 text-[11px] text-slate-300" title="Anexos simulados">
            <Paperclip className="h-3 w-3" /> {task.attachments.length}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <TaskStatusBadge status={task.status} />
        {task.type === "cancelamento" && !timeLeft && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800/70 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
            <Clock3 className="h-3 w-3" /> Calculando prazo
          </span>
        )}
        {task.type === "cancelamento" && timeLeft && (
          <span className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
            timeLeft.tone === "danger" && "border-rose-400/40 bg-rose-500/10 text-rose-200",
            timeLeft.tone === "warning" && "border-amber-400/40 bg-amber-500/10 text-amber-200",
            timeLeft.tone === "safe" && "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
          )}>
            <Clock3 className="h-3 w-3" /> {timeLeft.label}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2 text-xs text-slate-300">
        <div className="flex items-center gap-2"><UserRound className="h-3.5 w-3.5 text-slate-500" />{task.type === "chamado" ? `Líder: ${task.requester ?? task.createdBy}` : `Atendente: ${task.createdBy}`}</div>
        {task.type === "cancelamento" && (
          <>
            <div>Matrícula: <span className="font-medium text-slate-100">{task.matricula}</span></div>
            <div>Início: {formatDate(task.startedAt)} · Fim previsto: {formatDate(task.dueAt)}</div>
            <div className="flex items-center gap-1 text-slate-400"><AlertTriangle className="h-3.5 w-3.5" /> Prazo padrão: 72 horas</div>
          </>
        )}
        {task.type === "indicacao" && (
          <>
            <div>Destinatário: <span className="font-medium text-slate-100">{task.recipientName}</span></div>
            <div>Quantidade de indicações: <span className="font-medium text-slate-100">{task.referralCount}</span></div>
          </>
        )}
        {task.type === "chamado" && (
          <>
            <div>Progresso: <span className="font-medium text-slate-100">{task.status}</span></div>
            {task.protocol && <div>Protocolo: <span className="font-medium text-slate-100">{task.protocol}</span></div>}
          </>
        )}
        {task.column === "finalizados" && (
          <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-100"><FileText className="mr-1 inline h-3.5 w-3.5" />{task.result ?? "Tarefa concluída visualmente."}</div>
        )}
      </div>
    </button>
  )
}
