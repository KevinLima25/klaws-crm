"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, X, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { TaskAttachments } from "./task-attachments"
import { TaskAutomation } from "./task-automation"
import { TaskStatusBadge } from "./task-status-badge"
import { TaskTimeline } from "./task-timeline"
import type { Task, TaskRole, TaskStatus } from "./types"

const formatDate = (value?: string) => value ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "Não informado"

type Props = {
  task: Task | null
  role: TaskRole
  onClose: () => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
}

export function TaskDetails({ task, role, onClose, onStatusChange }: Props) {
  const [rejectionReason, setRejectionReason] = useState("")

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    if (task) document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [task, onClose])

  if (!task) return null

  const canApprove = role === "admin_financeiro" && task.type === "chamado" && task.status === "Aguardando aprovação"

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Detalhes da tarefa ${task.title}`}>
      <button className="absolute inset-0 cursor-default" type="button" onClick={onClose} aria-label="Fechar detalhes da tarefa" />
      <aside className="relative h-full w-full overflow-y-auto border-l border-[#2a2d42] bg-[#0f111b] p-4 shadow-2xl sm:max-w-3xl sm:p-6">
        <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-4 flex items-start justify-between gap-4 border-b border-[#23263a] bg-[#0f111b]/95 p-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:p-6">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap gap-2"><TaskStatusBadge status={task.status} /><span className="rounded-full border border-slate-700 px-2.5 py-0.5 text-xs font-semibold text-slate-300">{task.type}</span></div>
            <h2 className="text-xl font-bold text-white">{task.title}</h2>
            <p className="mt-1 text-sm text-slate-400">{task.description}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="text-slate-300" aria-label="Fechar painel de detalhes"><X className="h-5 w-5" /></Button>
        </div>

        <div className="space-y-4">
          <section className="grid gap-3 rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4 sm:grid-cols-2">
            <Info label="Criador" value={task.createdBy} />
            <Info label="Equipe" value={task.teamId} />
            <Info label="Criada em" value={formatDate(task.createdAt)} />
            <Info label="Prazo" value={formatDate(task.dueAt)} />
            {task.matricula && <Info label="Matrícula" value={task.matricula} />}
            {task.recipientName && <Info label="Destinatário" value={task.recipientName} />}
            {task.referralCount !== undefined && <Info label="Quantidade" value={`${task.referralCount} indicações`} />}
            {task.cancellationData && <Info label="Atendente da Franquia" value={task.cancellationData.attendantName} />}
            {task.cancellationData && <Info label="Nome Completo do Filiado" value={task.cancellationData.memberFullName} />}
            {task.cancellationData && <Info label="E-mail" value={task.cancellationData.email} />}
            {task.cancellationData?.mobilePhone && <Info label="Celular do Filiado" value={task.cancellationData.mobilePhone} />}
            {task.cancellationData?.phone && <Info label="Telefone do Filiado" value={task.cancellationData.phone} />}
            {task.cancellationData && <Info label="Franquia do Filiado" value={task.cancellationData.franchise} />}
            {task.referralData && <Info label="Nome de quem indicou" value={task.referralData.referrerName} />}
            {task.referralData && <Info label="CPF de quem indicou" value={task.referralData.referrerCpf} />}
            {task.referralData && <Info label="Chave PIX" value={task.referralData.pixKey} />}
            {task.referralData && <Info label="PIX usa CPF" value={task.referralData.useCpfAsPixKey ? "Sim" : "Não"} />}
            {task.referralData && <Info label="Nome do vendedor" value={task.referralData.sellerName} />}
            {task.protocol && <Info label="Protocolo fictício" value={task.protocol} />}
            {task.category && <Info label="Categoria" value={task.category} />}
            {task.priority && <Info label="Prioridade" value={task.priority} />}
            {task.result && <Info label="Resultado" value={task.result} wide />}
          </section>

          {canApprove && (
            <section className="rounded-2xl border border-violet-400/20 bg-violet-500/10 p-4">
              <h3 className="font-semibold text-white">Ações administrativas simuladas</h3>
              <p className="mt-1 text-sm text-slate-300">Os botões abaixo alteram apenas o estado local do mock.</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Button type="button" onClick={() => onStatusChange(task.id, "Aguardando abertura")} className="bg-emerald-500 text-white hover:bg-emerald-400" aria-label="Aprovar e abrir chamado simulado"><CheckCircle2 className="h-4 w-4" /> Aprovar e abrir chamado</Button>
                <Button type="button" variant="outline" onClick={() => onStatusChange(task.id, "Reprovada")} className="border-rose-400/30 bg-rose-500/10 text-rose-100 hover:bg-rose-500/20" aria-label="Reprovar chamado simulado"><XCircle className="h-4 w-4" /> Reprovar</Button>
              </div>
              <label className="mt-3 block text-xs font-medium text-slate-400">
                Justificativa simulada de reprovação
                <textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} className="mt-1 min-h-20 w-full rounded-xl border border-[#2a2d42] bg-[#11131e] p-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50" placeholder="Descreva o motivo visual da reprovação" />
              </label>
            </section>
          )}

          {task.type === "chamado" && role !== "usuario" && task.status !== "Aguardando aprovação" && task.column !== "finalizados" && (
            <section className="rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4">
              <h3 className="font-semibold text-white">Fluxo visual do chamado</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["Aguardando abertura", "Chamado aberto", "Aguardando resposta TODOS", "Respondido", "Finalizado"] as TaskStatus[]).map((status) => (
                  <Button key={status} type="button" variant="outline" size="sm" onClick={() => onStatusChange(task.id, status)} className={cn("border-[#2a2d42] bg-[#171928] text-slate-200", task.status === status && "border-indigo-400 bg-indigo-500/20 text-white")} aria-label={`Alterar chamado para ${status}`}>{status}</Button>
                ))}
              </div>
            </section>
          )}

          <TaskTimeline items={task.timeline} />
          <section className="rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4">
            <h3 className="font-semibold text-white">Comentários simulados</h3>
            <div className="mt-3 space-y-2">
              {task.comments.length === 0 ? <p className="text-sm text-slate-500">Nenhum comentário simulado.</p> : task.comments.map((comment) => (
                <div key={comment.id} className="rounded-xl bg-[#171928] p-3">
                  <p className="text-sm text-white">{comment.body}</p>
                  <p className="mt-1 text-xs text-slate-500">{comment.author} · {formatDate(comment.at)}</p>
                </div>
              ))}
            </div>
          </section>
          <TaskAutomation automation={task.automation} />
          {(task.type === "indicacao" || task.type === "chamado" || task.attachments.length > 0) && <TaskAttachments attachments={task.attachments} />}
        </div>
      </aside>
    </div>
  )
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={cn("rounded-xl bg-[#171928] p-3", wide && "sm:col-span-2")}>
      <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm text-slate-100">{value}</p>
    </div>
  )
}
