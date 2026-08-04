"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { FormEvent } from "react"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Task, TaskRole, TaskType } from "./types"

type Props = {
  open: boolean
  role: TaskRole
  onClose: () => void
  onCreate: (task: Task) => void
}

export function TaskCreateDialog({ open, role, onClose, onCreate }: Props) {
  const [type, setType] = useState<TaskType>("cancelamento")
  const [title, setTitle] = useState("")
  const [primary, setPrimary] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Task["priority"]>("Média")
  const [files, setFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const allowedTypes = useMemo(() => {
    const base: TaskType[] = ["cancelamento", "indicacao"]
    if (role !== "usuario") base.push("chamado")
    return base
  }, [role])
  const selectedType = allowedTypes.includes(type) ? type : "cancelamento"

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    if (open) document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  function reset() {
    setTitle("")
    setPrimary("")
    setQuantity("1")
    setDescription("")
    setPriority("Média")
    setFiles([])
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const now = new Date()
    const isCancellation = selectedType === "cancelamento"
    const isReferral = selectedType === "indicacao"
    const newTask: Task = {
      id: `local-${selectedType}-${now.getTime()}`,
      title: title || (isCancellation ? "Novo cancelamento" : isReferral ? "Nova indicação" : "Novo chamado"),
      type: selectedType,
      column: isCancellation ? "cancelamentos" : isReferral ? "indicacoes" : "chamados",
      status: selectedType === "chamado" ? "Aguardando aprovação" : "Aberta",
      description: description || "Tarefa criada localmente para demonstração visual.",
      createdBy: role === "lider" ? "Líder mock" : role === "admin_financeiro" ? "Admin Financeiro mock" : "Usuário mock",
      createdByRole: role,
      teamId: role === "usuario" ? "alpha" : "alpha",
      createdAt: now.toISOString(),
      startedAt: isCancellation ? now.toISOString() : undefined,
      dueAt: isCancellation ? new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString() : undefined,
      matricula: isCancellation ? primary : undefined,
      customerName: isCancellation ? title : undefined,
      cancellationReason: isCancellation ? description : undefined,
      recipientName: isReferral ? primary : undefined,
      referralCount: isReferral ? Number(quantity) || 1 : undefined,
      requester: selectedType === "chamado" ? "Líder mock" : undefined,
      category: selectedType === "chamado" ? primary || "Geral" : undefined,
      priority: selectedType === "chamado" ? priority : undefined,
      attachments: files.map((file, index) => ({ id: `new-att-${index}-${now.getTime()}`, name: file.name, type: file.type || "Arquivo", size: `${Math.max(1, Math.round(file.size / 1024))} KB`, uploadedAt: now.toISOString(), retained: true })),
      timeline: [{ id: `new-tl-${now.getTime()}`, at: now.toISOString(), user: "Interface mock", action: "Tarefa criada", details: "Registro local sem persistência após recarregar.", tone: "info" }],
      comments: [{ id: `new-comment-${now.getTime()}`, author: "Interface mock", at: now.toISOString(), body: "Demonstração visual: nenhuma API foi chamada." }],
      automation: { status: selectedType === "chamado" ? "Aguardando aprovação" : "Não iniciada", type: selectedType === "chamado" ? "Abertura de chamado mockada" : "Sem automação", attempts: 0, connectorVersion: "mock-1.0.0" },
    }
    onCreate(newTask)
    reset()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Criar nova tarefa mockada">
      <button className="absolute inset-0 cursor-default" type="button" onClick={onClose} aria-label="Fechar formulário de nova tarefa" />
      <form onSubmit={handleSubmit} className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#2a2d42] bg-[#0f111b] p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Nova tarefa</h2>
            <p className="mt-1 text-sm text-slate-400">Demonstração local: a tarefa não persiste após recarregar.</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="text-slate-300" aria-label="Fechar formulário"><X className="h-5 w-5" /></Button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
            Tipo
            <select value={selectedType} onChange={(event) => setType(event.target.value as TaskType)} className="h-11 rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" aria-label="Tipo da tarefa">
              {allowedTypes.map((allowedType) => <option key={allowedType} value={allowedType}>{allowedType === "cancelamento" ? "Cancelamento" : allowedType === "indicacao" ? "Indicação" : "Chamado"}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
            {selectedType === "chamado" ? "Título" : selectedType === "indicacao" ? "Descrição curta" : "Nome do cliente"}
            <Input value={title} onChange={(event) => setTitle(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white" placeholder="Informe o título" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
            {selectedType === "cancelamento" ? "Matrícula" : selectedType === "indicacao" ? "Nome de quem receberá" : "Categoria"}
            <Input value={primary} onChange={(event) => setPrimary(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white" placeholder="Preencha o campo" />
          </label>
          {selectedType === "indicacao" && (
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
              Quantidade de indicações
              <Input type="number" min={1} value={quantity} onChange={(event) => setQuantity(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white" />
            </label>
          )}
          {selectedType === "chamado" && (
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
              Prioridade
              <select value={priority} onChange={(event) => setPriority(event.target.value as Task["priority"])} className="h-11 rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" aria-label="Prioridade do chamado">
                <option>Baixa</option><option>Média</option><option>Alta</option><option>Crítica</option>
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-400 sm:col-span-2">
            {selectedType === "cancelamento" ? "Motivo e observações" : "Descrição"}
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 rounded-xl border border-[#2a2d42] bg-[#11131e] p-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" placeholder="Detalhe a solicitação visual" />
          </label>
          {(selectedType === "indicacao" || selectedType === "chamado") && (
            <div className="sm:col-span-2">
              <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} aria-label="Selecionar anexos da nova tarefa" />
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="border-[#2a2d42] bg-[#11131e] text-slate-100 hover:bg-[#202337]" aria-label="Selecionar anexos simulados"><Plus className="h-4 w-4" /> Anexos simulados</Button>
              {files.length > 0 && <p className="mt-2 text-xs text-slate-400">{files.length} arquivo(s) selecionado(s) apenas localmente.</p>}
            </div>
          )}
        </div>

        <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-100">Esta criação é uma demonstração visual. Não há persistência, API, Supabase, n8n ou automação real.</div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} className="border-[#2a2d42] bg-[#11131e] text-slate-100 hover:bg-[#202337]">Cancelar</Button>
          <Button type="submit" className="bg-indigo-500 text-white hover:bg-indigo-400"><Plus className="h-4 w-4" /> Salvar mock</Button>
        </div>
      </form>
    </div>
  )
}
