import { cn } from "@/lib/utils"
import type { TaskTimelineItem } from "./types"

const toneStyles: Record<TaskTimelineItem["tone"], string> = {
  info: "bg-sky-400",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  danger: "bg-rose-400",
}

const formatDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value))

export function TaskTimeline({ items }: { items: TaskTimelineItem[] }) {
  return (
    <section className="rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4">
      <h3 className="font-semibold text-white">Timeline e auditoria visual</h3>
      <p className="mt-1 text-xs text-slate-400">Os registros da tarefa serão mantidos para auditoria por até 6 meses.</p>
      <div className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-[16px_1fr] gap-3">
            <span className={cn("mt-1 h-3 w-3 rounded-full ring-4 ring-[#171928]", toneStyles[item.tone])} />
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-sm font-medium text-white">{item.action}</p>
                <span className="text-xs text-slate-500">{formatDate(item.at)}</span>
              </div>
              <p className="text-xs text-slate-400">{item.user}</p>
              <p className="mt-1 text-sm text-slate-300">{item.details}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
