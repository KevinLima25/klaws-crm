"use client"

import { useState, useEffect } from "react"
import { User, Shield, Key, Clock, AlertTriangle, Fingerprint } from "lucide-react"

interface EmployeeDetail {
  id: string
  internal_enrollment: string
  full_name: string
  cpf: string | null
  corporate_email: string
  phone: string | null
  status: string
  hired_at: string | null
  terminated_at: string | null
  auth_link: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
  assignments: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  sessions: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  audit: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
}

interface Props { employeeId: string }

export function EmployeeDetailPage({ employeeId }: Props) {
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setLoading(true); setError(null)
    fetch(`/api/v1/employees/${employeeId}`)
      .then((r) => r.json())
      .then((res) => { if (res.data) setEmployee(res.data); else setError(res.error?.message || "Erro") })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [employeeId])

  if (loading) return (
    <main className="flex items-center justify-center p-6 min-h-[50vh]">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </main>
  )

  if (error || !employee) return (
    <main className="flex flex-col items-center justify-center p-6 min-h-[50vh] gap-4">
      <AlertTriangle className="h-10 w-10 text-rose-400" />
      <p className="text-sm text-rose-400">{error || "Funcionário não encontrado"}</p>
    </main>
  )

  const maskedCpf = employee.cpf ? `${employee.cpf.slice(0, 3)}.***.***-${employee.cpf.slice(-2)}` : null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeAssignment = employee.assignments?.find((a: any) => !a.ended_at)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeSessions = employee.sessions?.filter((s: any) => !s.revoked_at)

  return (
    <main className="space-y-6 p-6">
      <header className="border-b border-[#1e2030] pb-4">
        <p className="text-xs text-slate-500 uppercase tracking-wider">Funcionário</p>
        <h1 className="text-2xl font-semibold text-slate-100">{employee.full_name}</h1>
        <p className="mt-1 font-mono text-sm text-indigo-400">Matrícula: {employee.internal_enrollment}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300"><User className="h-4 w-4" /> Perfil</h2>
          <div className="space-y-2 text-sm text-slate-400">
            <p>Nome: <span className="text-slate-200">{employee.full_name}</span></p>
            <p>Email: <span className="text-slate-200">{employee.corporate_email}</span></p>
            {maskedCpf && <p>CPF: <span className="text-slate-200">{maskedCpf}</span></p>}
            {employee.phone && <p>Telefone: <span className="text-slate-200">{employee.phone}</span></p>}
            {employee.hired_at && <p>Admissão: <span className="text-slate-200">{employee.hired_at}</span></p>}
            <p>Status: <span className="capitalize text-slate-200">{employee.status}</span></p>
          </div>
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300"><Key className="h-4 w-4" /> Acesso</h2>
          {employee.auth_link ? (
            <div className="space-y-2 text-sm text-slate-400">
              <p>Status: <span className="text-slate-200 capitalize">{employee.auth_link.access_status}</span></p>
              <p>MFA: <span className="text-slate-200">{employee.auth_link.mfa_required ? "Obrigatório" : "Não configurado"}</span></p>
              {employee.auth_link.last_login_at && <p>Último login: <span className="text-slate-200">{new Date(employee.auth_link.last_login_at).toLocaleString("pt-BR")}</span></p>}
            </div>
          ) : <p className="text-sm text-slate-500">Nenhum vínculo de autenticação.</p>}
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300"><Shield className="h-4 w-4" /> Atribuição Atual</h2>
          {activeAssignment ? (
            <div className="space-y-2 text-sm text-slate-400">
              <p>Cargo: <span className="text-slate-200">{activeAssignment.role?.name || activeAssignment.role_id}</span></p>
              <p>Departamento: <span className="text-slate-200">{activeAssignment.department?.name || activeAssignment.department_id}</span></p>
              <p>Unidade: <span className="text-slate-200">{activeAssignment.unit?.name || activeAssignment.unit_id}</span></p>
            </div>
          ) : <p className="text-sm text-slate-500">Nenhuma atribuição ativa.</p>}
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300"><Fingerprint className="h-4 w-4" /> Sessões</h2>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {activeSessions?.length ? activeSessions.slice(0, 5).map((s: any) => (
            <div key={s.id} className="mb-2 text-xs text-slate-400">
              <p className="text-slate-300">{s.device_name || "Dispositivo desconhecido"}</p>
              <p>Início: {new Date(s.started_at).toLocaleString("pt-BR")} · Expira: {new Date(s.expires_at).toLocaleString("pt-BR")}</p>
            </div>
          )) : <p className="text-sm text-slate-500">Nenhuma sessão ativa.</p>}
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4 lg:col-span-2">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300"><Clock className="h-4 w-4" /> Auditoria</h2>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {employee.audit?.length ? employee.audit.slice(0, 10).map((e: any) => (
            <div key={e.id} className="mb-2 flex items-center justify-between border-b border-[#1e2030] pb-2 text-xs text-slate-400">
              <span>{e.event_type}</span>
              <span>{new Date(e.created_at).toLocaleString("pt-BR")}</span>
            </div>
          )) : <p className="text-sm text-slate-500">Nenhum evento de auditoria.</p>}
        </div>
      </section>
    </main>
  )
}
