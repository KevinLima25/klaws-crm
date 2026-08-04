import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { TaskStatus } from "./types"

const statusStyles: Record<TaskStatus, string> = {
  "Aberta": "border-sky-400/30 bg-sky-500/10 text-sky-200",
  "Em andamento": "border-indigo-400/30 bg-indigo-500/10 text-indigo-200",
  "Próxima do prazo": "border-amber-400/40 bg-amber-500/10 text-amber-200",
  "Vencida": "border-rose-400/40 bg-rose-500/10 text-rose-200",
  "Concluída": "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
  "Aguardando aprovação": "border-violet-400/30 bg-violet-500/10 text-violet-200",
  "Reprovada": "border-rose-400/40 bg-rose-500/10 text-rose-200",
  "Aguardando abertura": "border-cyan-400/30 bg-cyan-500/10 text-cyan-200",
  "Chamado aberto": "border-blue-400/30 bg-blue-500/10 text-blue-200",
  "Aguardando resposta TODOS": "border-amber-400/40 bg-amber-500/10 text-amber-200",
  "Respondido": "border-teal-400/30 bg-teal-500/10 text-teal-200",
  "Finalizado": "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
  "Falha na automação": "border-red-400/40 bg-red-500/10 text-red-200",
}

export function TaskStatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  return <Badge variant="outline" className={cn("whitespace-nowrap", statusStyles[status], className)}>{status}</Badge>
}
