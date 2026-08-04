import { Bot, RefreshCcw } from "lucide-react"
import type { TaskAutomation } from "./types"

const formatDate = (value?: string) => value ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "Não registrada"

export function TaskAutomation({ automation }: { automation: TaskAutomation }) {
  return (
    <section className="rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4">
      <div className="mb-3 flex items-center gap-2 text-white">
        <Bot className="h-4 w-4 text-indigo-300" />
        <h3 className="font-semibold">Automação</h3>
      </div>
      <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
        <Info label="Status" value={automation.status} />
        <Info label="Tipo" value={automation.type} />
        <Info label="Última execução" value={formatDate(automation.lastRun)} />
        <Info label="Tentativas" value={String(automation.attempts)} />
        <Info label="Protocolo" value={automation.protocol ?? "Não registrado"} />
        <Info label="Versão do conector" value={automation.connectorVersion} />
        {automation.currentError && <Info label="Erro atual" value={automation.currentError} tone="danger" />}
        {automation.nextRetry && <Info label="Próxima tentativa" value={formatDate(automation.nextRetry)} />}
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-slate-800/60 p-3 text-xs text-slate-400">
        <RefreshCcw className="h-3.5 w-3.5" /> Nenhuma automação real é executada nesta etapa.
      </p>
    </section>
  )
}

function Info({ label, value, tone }: { label: string; value: string; tone?: "danger" }) {
  return (
    <div className="rounded-xl bg-[#171928] p-3">
      <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={tone === "danger" ? "mt-1 text-rose-200" : "mt-1 text-slate-100"}>{value}</p>
    </div>
  )
}
