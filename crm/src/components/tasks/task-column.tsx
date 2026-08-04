import { LockKeyhole } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskCard } from "./task-card"
import type { Task, TaskColumnDefinition } from "./types"

type Props = {
  column: TaskColumnDefinition
  tasks: Task[]
  blocked?: boolean
  onOpenTask: (task: Task) => void
}

export function TaskColumn({ column, tasks, blocked, onOpenTask }: Props) {
  const Icon = column.icon

  return (
    <section className={cn("flex h-[calc(100vh-286px)] min-h-[520px] w-[310px] shrink-0 flex-col rounded-3xl border bg-gradient-to-b p-3", column.accent)} aria-label={`Coluna ${column.title}`}>
      <header className="mb-3 flex items-start justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10"><Icon className="h-4 w-4" /></span>
            <h2 className="text-sm font-bold">{column.title}</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">{column.description}</p>
        </div>
        <span className="rounded-full bg-black/20 px-2.5 py-1 text-xs font-semibold text-slate-200">{blocked ? 0 : tasks.length}</span>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#30344c]">
        {blocked ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#11131e]/70 p-6 text-center text-sm text-slate-400">
            <LockKeyhole className="mb-3 h-8 w-8 text-slate-500" />
            Chamados ficam bloqueados para o perfil usuário nesta demonstração visual.
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#11131e]/70 p-4 text-center text-sm text-slate-500">
            Nenhuma tarefa nesta coluna para os filtros atuais.
          </div>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} onOpen={onOpenTask} />)
        )}
      </div>
    </section>
  )
}
