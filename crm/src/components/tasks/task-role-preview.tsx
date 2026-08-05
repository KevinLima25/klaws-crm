import { ShieldAlert } from "lucide-react"
import { taskRoleDescriptions, taskRoleLabels } from "./mock-data"
import type { TaskRole } from "./types"

type Props = {
  role: TaskRole
  currentUser: {
    name: string
    cargo: string
  }
  onRoleChange: (role: TaskRole) => void
}

export function TaskRolePreview({ role, currentUser, onRoleChange }: Props) {
  return (
    <div className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-3 text-amber-100">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">Modo visual de perfil</p>
            <p className="mt-1 text-sm text-amber-50">{taskRoleDescriptions[role]}</p>
            <p className="mt-2 text-xs text-amber-200/80">
              Usuário ativo: <span className="font-semibold text-amber-50">{currentUser.name}</span>
              {currentUser.cargo ? ` · Cargo: ${currentUser.cargo}` : " · Cargo não informado"}
            </p>
          </div>
        </div>
        {/* MOCK DE DEMONSTRAÇÃO — não representa autorização ou RLS real. */}
        <label className="flex min-w-52 flex-col gap-1 text-xs font-medium text-amber-100">
          Perfil mockado
          <select
            value={role}
            onChange={(event) => onRoleChange(event.target.value as TaskRole)}
            className="h-10 rounded-lg border border-amber-300/20 bg-[#171928] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
            aria-label="Selecionar perfil mockado de demonstração"
          >
            {Object.entries(taskRoleLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
