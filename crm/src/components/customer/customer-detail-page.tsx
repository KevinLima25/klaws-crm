"use client"

import { useState, useEffect } from "react"
import { User, Phone, Mail, MapPin, FileText, AlertTriangle } from "lucide-react"

interface CustomerDetail {
  id: string
  full_name: string
  social_name: string | null
  cpf: string | null
  birth_date: string | null
  status: string
  enrollments: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  contacts: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  addresses: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  dependents: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  documents: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
}

interface Props {
  customerId: string
}

export function CustomerDetailPage({ customerId }: Props) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setLoading(true)
    setError(null)
    fetch(`/api/v1/customers/${customerId}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setCustomer(res.data)
        else setError(res.error?.message || "Erro ao carregar")
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [customerId])

  if (loading) {
    return (
      <main className="flex items-center justify-center p-6 min-h-[50vh]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </main>
    )
  }

  if (error || !customer) {
    return (
      <main className="flex flex-col items-center justify-center p-6 min-h-[50vh] gap-4">
        <AlertTriangle className="h-10 w-10 text-rose-400" />
        <p className="text-sm text-rose-400">{error || "Cliente não encontrado"}</p>
      </main>
    )
  }

  const maskedCpf = customer.cpf
    ? `${customer.cpf.slice(0, 3)}.***.***-${customer.cpf.slice(-2)}`
    : null

  return (
    <main className="space-y-6 p-6">
      <header className="border-b border-[#1e2030] pb-4">
        <p className="text-xs text-slate-500 uppercase tracking-wider">Cliente</p>
        <h1 className="text-2xl font-semibold text-slate-100">{customer.full_name}</h1>
        <div className="mt-1 flex items-center gap-3 text-sm text-slate-400">
          {maskedCpf && <span>CPF: {maskedCpf}</span>}
          {customer.enrollments?.[0]?.enrollment_number && (
            <span className="font-mono text-indigo-400">
              Matrícula: {customer.enrollments[0].enrollment_number}
            </span>
          )}
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
            <User className="h-4 w-4" /> Dados Pessoais
          </h2>
          <div className="space-y-2 text-sm text-slate-400">
            <p>Nome: <span className="text-slate-200">{customer.full_name}</span></p>
            {customer.social_name && <p>Nome Social: <span className="text-slate-200">{customer.social_name}</span></p>}
            {maskedCpf && <p>CPF: <span className="text-slate-200">{maskedCpf}</span></p>}
            {customer.birth_date && <p>Nascimento: <span className="text-slate-200">{customer.birth_date}</span></p>}
            <p>Status: <span className="capitalize text-slate-200">{customer.status}</span></p>
          </div>
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
            <Phone className="h-4 w-4" /> Contatos
          </h2>
          {customer.contacts?.length ? (
            <div className="space-y-2 text-sm text-slate-400">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {customer.contacts.map((c: any) => (
                <p key={c.id}>
                  {c.contact_type === "email" ? <Mail className="inline h-3 w-3 mr-1" /> : <Phone className="inline h-3 w-3 mr-1" />}
                  <span className="text-slate-200">{c.contact_value}</span>
                  {c.is_primary && <span className="ml-1 text-[10px] text-indigo-400">Principal</span>}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Nenhum contato registrado.</p>
          )}
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
            <MapPin className="h-4 w-4" /> Endereços
          </h2>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {customer.addresses?.length ? customer.addresses.map((a: any) => (
            <div key={a.id} className="mb-2 text-sm text-slate-400">
              <p className="text-slate-200">{a.street}, {a.number} - {a.district}</p>
              <p>{a.city}/{a.state} - {a.postal_code}</p>
            </div>
          )) : <p className="text-sm text-slate-500">Nenhum endereço registrado.</p>}
        </div>

        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
            <FileText className="h-4 w-4" /> Documentos
          </h2>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {customer.documents?.length ? customer.documents.map((d: any) => (
            <div key={d.id} className="mb-2 text-sm text-slate-400">
              <p className="text-slate-200">{d.file_name}</p>
              <p className="text-xs">{(d.size_bytes / 1024).toFixed(1)} KB · {d.document_type}</p>
            </div>
          )) : <p className="text-sm text-slate-500">Nenhum documento anexado.</p>}
        </div>
      </section>
    </main>
  )
}
