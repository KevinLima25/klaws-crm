"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { FormEvent } from "react"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockTaskSellers } from "./mock-data"
import { FIXED_FRANCHISE_NAME, type Task, type TaskRole, type TaskType } from "./types"
import {
  MEMBERSHIP_ID_EXAMPLE,
  formatBrazilianPhone,
  formatCpf,
  isValidCpf,
  normalizeDigits,
  normalizeMembershipId,
  validateCancellationDraft,
  validateReferralDraft,
  type CancellationDraft,
  type FormErrors,
  type ReferralDraft,
} from "./validation"

type Props = {
  open: boolean
  role: TaskRole
  currentUserName: string
  onClose: () => void
  onCreate: (task: Task) => void
}

const emptyReferral: ReferralDraft = {
  referrerName: "",
  referrerCpf: "",
  completedMembershipId: "",
  pixKey: "",
  useCpfAsPixKey: false,
  sellerId: "",
  sellerName: "",
}

type FieldName = keyof CancellationDraft | keyof ReferralDraft

export function TaskCreateDialog({ open, role, currentUserName, onClose, onCreate }: Props) {
  const [type, setType] = useState<TaskType>("cancelamento")
  const [title, setTitle] = useState("")
  const [primary, setPrimary] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Task["priority"]>("Média")
  const [files, setFiles] = useState<File[]>([])
  const [cancellation, setCancellation] = useState<CancellationDraft>(() => ({ attendantName: currentUserName, memberFullName: "", email: "", membershipId: "", mobilePhone: "", phone: "" }))
  const [referral, setReferral] = useState<ReferralDraft>(emptyReferral)
  const [cancellationErrors, setCancellationErrors] = useState<FormErrors<CancellationDraft>>({})
  const [referralErrors, setReferralErrors] = useState<FormErrors<ReferralDraft>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLSelectElement>>>({})

  const allowedTypes = useMemo(() => {
    const base: TaskType[] = ["cancelamento", "indicacao"]
    if (role !== "usuario") base.push("chamado")
    return base
  }, [role])
  const selectedType = allowedTypes.includes(type) ? type : "cancelamento"
  const sellerOptions = useMemo(() => mockTaskSellers.filter((seller) => seller.role === "vendedor"), [])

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
    setDescription("")
    setPriority("Média")
    setFiles([])
    setCancellation({ attendantName: currentUserName, memberFullName: "", email: "", membershipId: "", mobilePhone: "", phone: "" })
    setReferral(emptyReferral)
    setCancellationErrors({})
    setReferralErrors({})
  }

  function focusFirstError(errors: Record<string, string | undefined>) {
    const firstField = Object.keys(errors).find((field) => errors[field]) as FieldName | undefined
    if (firstField) fieldRefs.current[firstField]?.focus()
  }

  function registerField(name: FieldName, node: HTMLInputElement | HTMLSelectElement | null) {
    if (node) fieldRefs.current[name] = node
  }

  function buildBaseTask(now: Date, taskTitle: string, taskDescription: string): Task {
    const isCancellation = selectedType === "cancelamento"
    const isReferral = selectedType === "indicacao"
    return {
      id: `local-${selectedType}-${now.getTime()}`,
      title: taskTitle || (isCancellation ? "Novo cancelamento" : isReferral ? "Nova indicação" : "Novo chamado"),
      type: selectedType,
      column: isCancellation ? "cancelamentos" : isReferral ? "indicacoes" : "chamados",
      status: selectedType === "chamado" ? "Aguardando aprovação" : "Aberta",
      description: taskDescription || "Tarefa criada localmente para demonstração visual.",
      createdBy: role === "lider" ? "Líder mock" : role === "admin_financeiro" ? "Admin Financeiro mock" : currentUserName,
      createdByRole: role,
      teamId: role === "usuario" ? "alpha" : "alpha",
      createdAt: now.toISOString(),
      startedAt: isCancellation ? now.toISOString() : undefined,
      dueAt: isCancellation ? new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString() : undefined,
      requester: selectedType === "chamado" ? "Líder mock" : undefined,
      category: selectedType === "chamado" ? primary || "Geral" : undefined,
      priority: selectedType === "chamado" ? priority : undefined,
      attachments: files.map((file, index) => ({ id: `new-att-${index}-${now.getTime()}`, name: file.name, type: file.type || "Arquivo", size: `${Math.max(1, Math.round(file.size / 1024))} KB`, uploadedAt: now.toISOString(), retained: true })),
      timeline: [{ id: `new-tl-${now.getTime()}`, at: now.toISOString(), user: "Interface mock", action: "Tarefa criada", details: "Registro local sem persistência após recarregar.", tone: "info" }],
      comments: [{ id: `new-comment-${now.getTime()}`, author: "Interface mock", at: now.toISOString(), body: "Demonstração visual: nenhuma API foi chamada." }],
      automation: { status: selectedType === "chamado" ? "Aguardando aprovação" : "Não iniciada", type: selectedType === "chamado" ? "Abertura de chamado mockada" : "Sem automação", attempts: 0, connectorVersion: "mock-1.0.0" },
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const now = new Date()

    if (selectedType === "cancelamento") {
      const result = validateCancellationDraft(cancellation)
      setCancellationErrors(result.errors)
      if (!result.valid) {
        focusFirstError(result.errors)
        return
      }
      const data = result.data
      const newTask: Task = {
        ...buildBaseTask(now, data.memberFullName, `Cancelamento local de ${data.memberFullName}.`),
        matricula: data.membershipId,
        customerName: data.memberFullName,
        cancellationReason: description || undefined,
        cancellationData: data,
      }
      onCreate(newTask)
      reset()
      onClose()
      return
    }

    if (selectedType === "indicacao") {
      const result = validateReferralDraft(referral, sellerOptions.map((seller) => seller.id))
      setReferralErrors(result.errors)
      if (!result.valid) {
        focusFirstError(result.errors)
        return
      }
      const data = result.data
      const newTask: Task = {
        ...buildBaseTask(now, `Indicação de ${data.referrerName}`, `Indicação local vinculada à matrícula ${data.completedMembershipId}.`),
        matricula: data.completedMembershipId,
        recipientName: data.referrerName,
        referralCount: 1,
        referralData: data,
      }
      onCreate(newTask)
      reset()
      onClose()
      return
    }

    const newTask: Task = {
      ...buildBaseTask(now, title, description),
      requester: "Líder mock",
      category: primary || "Geral",
      priority,
    }
    onCreate(newTask)
    reset()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Criar nova tarefa mockada">
      <button className="absolute inset-0 cursor-default" type="button" onClick={onClose} aria-label="Fechar formulário de nova tarefa" />
      <form onSubmit={handleSubmit} className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#2a2d42] bg-[#0f111b] p-5 shadow-2xl sm:p-6">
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

          {selectedType === "cancelamento" && (
            <CancellationFormFields data={cancellation} errors={cancellationErrors} registerField={registerField} onChange={setCancellation} />
          )}

          {selectedType === "indicacao" && (
            <ReferralFormFields data={referral} errors={referralErrors} registerField={registerField} sellerOptions={sellerOptions} onChange={setReferral} />
          )}

          {selectedType === "chamado" && (
            <>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
                Título
                <Input value={title} onChange={(event) => setTitle(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white" placeholder="Informe o título" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
                Categoria
                <Input value={primary} onChange={(event) => setPrimary(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white" placeholder="Preencha o campo" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
                Prioridade
                <select value={priority} onChange={(event) => setPriority(event.target.value as Task["priority"])} className="h-11 rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" aria-label="Prioridade do chamado">
                  <option>Baixa</option><option>Média</option><option>Alta</option><option>Crítica</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-400 sm:col-span-2">
                Descrição
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 rounded-xl border border-[#2a2d42] bg-[#11131e] p-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" placeholder="Detalhe a solicitação visual" />
              </label>
            </>
          )}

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

function CancellationFormFields({ data, errors, registerField, onChange }: { data: CancellationDraft; errors: FormErrors<CancellationDraft>; registerField: (name: FieldName, node: HTMLInputElement | HTMLSelectElement | null) => void; onChange: (data: CancellationDraft) => void }) {
  return (
    <>
      <FieldSection title="Dados do atendimento" />
      <TextField name="attendantName" label="Atendente da Franquia" required value={data.attendantName} error={errors.attendantName} registerField={registerField} onChange={(value) => onChange({ ...data, attendantName: value })} />

      <FieldSection title="Dados do filiado" />
      <TextField name="memberFullName" label="Nome Completo do Filiado" required value={data.memberFullName} error={errors.memberFullName} registerField={registerField} onChange={(value) => onChange({ ...data, memberFullName: value })} />
      <TextField name="membershipId" label="Matrícula do Filiado" required value={data.membershipId} error={errors.membershipId} registerField={registerField} placeholder={MEMBERSHIP_ID_EXAMPLE} help={`Exemplo: ${MEMBERSHIP_ID_EXAMPLE}`} onChange={(value) => onChange({ ...data, membershipId: normalizeMembershipId(value) })} />

      <FieldSection title="Contato" />
      <TextField name="email" label="E-mail" required type="email" value={data.email} error={errors.email} registerField={registerField} onChange={(value) => onChange({ ...data, email: value })} />
      <TextField name="mobilePhone" label="Celular do Filiado" type="tel" value={data.mobilePhone ?? ""} error={errors.mobilePhone} registerField={registerField} placeholder="(11) 99999-9999" onChange={(value) => onChange({ ...data, mobilePhone: formatBrazilianPhone(value) })} />
      <TextField name="phone" label="Telefone do Filiado" type="tel" value={data.phone ?? ""} error={errors.phone} registerField={registerField} placeholder="(11) 3333-4444" onChange={(value) => onChange({ ...data, phone: formatBrazilianPhone(value) })} />

      <FieldSection title="Franquia" />
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-400 sm:col-span-2">
        Franquia do Filiado <RequiredMark />
        <Input value={FIXED_FRANCHISE_NAME} readOnly aria-readonly="true" className="cursor-not-allowed border-[#2a2d42] bg-[#171928] text-slate-300" />
        <span className="text-[11px] text-slate-500">Valor fixo incluído automaticamente no objeto local.</span>
      </label>
    </>
  )
}

function ReferralFormFields({ data, errors, registerField, sellerOptions, onChange }: { data: ReferralDraft; errors: FormErrors<ReferralDraft>; registerField: (name: FieldName, node: HTMLInputElement | HTMLSelectElement | null) => void; sellerOptions: ReadonlyArray<{ id: string; name: string; role: string }>; onChange: (data: ReferralDraft) => void }) {
  function updateCpf(value: string) {
    const formattedCpf = formatCpf(value)
    const digits = normalizeDigits(formattedCpf)
    onChange({ ...data, referrerCpf: formattedCpf, pixKey: data.useCpfAsPixKey ? digits : data.pixKey })
  }

  function toggleCpfPix(checked: boolean) {
    if (checked && !isValidCpf(data.referrerCpf)) return
    onChange({ ...data, useCpfAsPixKey: checked, pixKey: checked ? normalizeDigits(data.referrerCpf) : data.pixKey })
  }

  return (
    <>
      <FieldSection title="Dados de quem indicou" />
      <TextField name="referrerName" label="Nome de quem indicou" required value={data.referrerName} error={errors.referrerName} registerField={registerField} onChange={(value) => onChange({ ...data, referrerName: value })} />
      <TextField name="referrerCpf" label="CPF de quem indicou" required value={data.referrerCpf} error={errors.referrerCpf} registerField={registerField} placeholder="000.000.000-00" onChange={updateCpf} />

      <FieldSection title="Matrícula" />
      <TextField name="completedMembershipId" label="Matrícula finalizada" required value={data.completedMembershipId} error={errors.completedMembershipId} registerField={registerField} placeholder={MEMBERSHIP_ID_EXAMPLE} help={`Exemplo: ${MEMBERSHIP_ID_EXAMPLE}`} onChange={(value) => onChange({ ...data, completedMembershipId: normalizeMembershipId(value) })} />

      <FieldSection title="Pagamento PIX" />
      <label className="flex items-start gap-3 rounded-xl border border-[#2a2d42] bg-[#11131e] p-3 text-sm text-slate-300 sm:col-span-2">
        <input type="checkbox" checked={data.useCpfAsPixKey} disabled={!isValidCpf(data.referrerCpf)} onChange={(event) => toggleCpfPix(event.target.checked)} className="mt-1 h-4 w-4 rounded border-[#2a2d42] bg-[#0f111b]" aria-describedby="useCpfAsPixKey-help useCpfAsPixKey-error" />
        <span>
          Usar CPF como chave PIX
          <span id="useCpfAsPixKey-help" className="block text-xs text-slate-500">Disponível após informar um CPF válido.</span>
          {errors.useCpfAsPixKey && <span id="useCpfAsPixKey-error" className="block text-xs text-rose-300">{errors.useCpfAsPixKey}</span>}
        </span>
      </label>
      <TextField name="pixKey" label="Chave PIX" required={!data.useCpfAsPixKey} value={data.pixKey} error={errors.pixKey} registerField={registerField} readOnly={data.useCpfAsPixKey} help={data.useCpfAsPixKey ? "Chave sincronizada com o CPF informado." : undefined} onChange={(value) => onChange({ ...data, pixKey: value })} />

      <FieldSection title="Vendedor" />
      <SelectField name="sellerId" label="Nome do vendedor" required value={data.sellerId} error={errors.sellerId} registerField={registerField} onChange={(sellerId) => {
        const seller = sellerOptions.find((option) => option.id === sellerId)
        onChange({ ...data, sellerId, sellerName: seller?.name ?? "" })
      }} options={sellerOptions.map((seller) => ({ value: seller.id, label: seller.name }))} />
    </>
  )
}

function FieldSection({ title }: { title: string }) {
  return <h3 className="border-b border-[#23263a] pb-2 pt-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-200 sm:col-span-2">{title}</h3>
}

function RequiredMark() {
  return <span className="text-rose-300" aria-label="obrigatório">*</span>
}

function TextField({ name, label, value, onChange, registerField, error, type = "text", required = false, placeholder, help, readOnly = false }: { name: FieldName; label: string; value: string; onChange: (value: string) => void; registerField: (name: FieldName, node: HTMLInputElement | HTMLSelectElement | null) => void; error?: string; type?: string; required?: boolean; placeholder?: string; help?: string; readOnly?: boolean }) {
  const errorId = `${name}-error`
  const helpId = `${name}-help`
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
      <span>{label} {required && <RequiredMark />}</span>
      <Input ref={(node) => registerField(name, node)} name={name} type={type} value={value} readOnly={readOnly} onChange={(event) => onChange(event.target.value)} className="border-[#2a2d42] bg-[#11131e] text-white read-only:cursor-not-allowed read-only:bg-[#171928] read-only:text-slate-300" placeholder={placeholder} aria-invalid={Boolean(error)} aria-describedby={[help ? helpId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined} />
      {help && <span id={helpId} className="text-[11px] text-slate-500">{help}</span>}
      {error && <span id={errorId} className="text-xs text-rose-300">{error}</span>}
    </label>
  )
}

function SelectField({ name, label, value, onChange, registerField, options, error, required = false }: { name: FieldName; label: string; value: string; onChange: (value: string) => void; registerField: (name: FieldName, node: HTMLInputElement | HTMLSelectElement | null) => void; options: { value: string; label: string }[]; error?: string; required?: boolean }) {
  const errorId = `${name}-error`
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-slate-400">
      <span>{label} {required && <RequiredMark />}</span>
      <select ref={(node) => registerField(name, node)} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50" aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}>
        <option value="">Selecione um vendedor</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error && <span id={errorId} className="text-xs text-rose-300">{error}</span>}
    </label>
  )
}
