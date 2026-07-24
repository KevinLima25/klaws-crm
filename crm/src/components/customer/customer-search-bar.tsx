"use client"

import { useState } from "react"
import { Search } from "lucide-react"

interface Props {
  value: string
  onChange(value: string): void
}

export function CustomerSearchBar({ value, onChange }: Props) {
  const [local, setLocal] = useState(value)

  return (
    <div className="max-w-2xl">
      <label htmlFor="customer-search" className="mb-2 block text-sm font-medium text-slate-300">
        Buscar cliente
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          id="customer-search"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") onChange(local) }}
          placeholder="Matrícula, CPF, telefone, e-mail ou nome"
          className="w-full rounded-lg border border-[#1e2030] bg-[#1c1e30] py-2.5 pl-10 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none"
        />
      </div>
    </div>
  )
}
