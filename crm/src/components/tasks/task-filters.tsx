import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { TaskFilters, TaskStatus, TaskType } from "./types"

const statusOptions: TaskStatus[] = ["Aberta", "Em andamento", "Próxima do prazo", "Vencida", "Concluída", "Aguardando aprovação", "Aguardando abertura", "Chamado aberto", "Aguardando resposta TODOS", "Finalizado", "Falha na automação"]
const typeOptions: { value: TaskType; label: string }[] = [
  { value: "cancelamento", label: "Cancelamentos" },
  { value: "indicacao", label: "Indicações" },
  { value: "chamado", label: "Chamados" },
]

type Props = {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  onRefresh: () => void
}

export function TaskFilters({ filters, onChange, onRefresh }: Props) {
  return (
    <div className="rounded-2xl border border-[#23263a] bg-[#171928]/80 p-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-slate-400">
          Buscar tarefas
          <span className="relative block min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              value={filters.query}
              onChange={(event) => onChange({ ...filters, query: event.target.value })}
              placeholder="Buscar por matrícula, protocolo, pessoa ou criador"
              className="w-full border-[#2a2d42] bg-[#11131e] pl-9 text-white placeholder:text-slate-500"
            />
          </span>
        </label>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] xl:w-auto xl:grid-cols-[180px_180px_auto]">
          <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-400">
            Status
            <select
              value={filters.status}
              onChange={(event) => onChange({ ...filters, status: event.target.value as TaskFilters["status"] })}
              className="h-11 w-full rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50 md:h-10"
              aria-label="Filtrar tarefas por status"
            >
              <option value="todos">Todos</option>
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-400">
            Tipo
            <select
              value={filters.type}
              onChange={(event) => onChange({ ...filters, type: event.target.value as "todos" | TaskType })}
              className="h-11 w-full rounded-lg border border-[#2a2d42] bg-[#11131e] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50 md:h-10"
              aria-label="Filtrar tarefas por tipo"
            >
              <option value="todos">Todos</option>
              {typeOptions.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>
          </label>

          <Button variant="outline" onClick={onRefresh} className="self-end border-[#2a2d42] bg-[#11131e] text-slate-200 hover:bg-[#202337]" aria-label="Atualizar mocks locais">
            Atualizar mocks
          </Button>
        </div>
      </div>
    </div>
  )
}
