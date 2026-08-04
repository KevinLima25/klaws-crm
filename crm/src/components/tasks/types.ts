import type { LucideIcon } from "lucide-react"

export type TaskRole = "usuario" | "lider" | "admin_financeiro"

export type TaskType = "cancelamento" | "indicacao" | "chamado"

export type TaskColumnId = "cancelamentos" | "indicacoes" | "chamados" | "finalizados"

export type TaskStatus =
  | "Aberta"
  | "Em andamento"
  | "Próxima do prazo"
  | "Vencida"
  | "Concluída"
  | "Aguardando aprovação"
  | "Reprovada"
  | "Aguardando abertura"
  | "Chamado aberto"
  | "Aguardando resposta TODOS"
  | "Respondido"
  | "Finalizado"
  | "Falha na automação"

export type AutomationStatus =
  | "Não iniciada"
  | "Aguardando aprovação"
  | "Na fila"
  | "Processando"
  | "Concluída"
  | "Falha"
  | "Revisão humana"

export type TaskAttachment = {
  id: string
  name: string
  type: string
  size: string
  uploadedAt: string
  retained: boolean
}

export type TaskTimelineItem = {
  id: string
  at: string
  user: string
  action: string
  details: string
  tone: "info" | "success" | "warning" | "danger"
}

export type TaskComment = {
  id: string
  author: string
  at: string
  body: string
}

export type TaskAutomation = {
  status: AutomationStatus
  type: string
  lastRun?: string
  attempts: number
  protocol?: string
  currentError?: string
  nextRetry?: string
  connectorVersion: string
}

export type Task = {
  id: string
  title: string
  type: TaskType
  column: TaskColumnId
  status: TaskStatus
  description: string
  createdBy: string
  createdByRole: TaskRole
  assignee?: string
  teamId: string
  createdAt: string
  startedAt?: string
  dueAt?: string
  completedAt?: string
  matricula?: string
  customerName?: string
  cancellationReason?: string
  recipientName?: string
  referralCount?: number
  requester?: string
  category?: string
  priority?: "Baixa" | "Média" | "Alta" | "Crítica"
  protocol?: string
  result?: string
  attachments: TaskAttachment[]
  timeline: TaskTimelineItem[]
  comments: TaskComment[]
  automation: TaskAutomation
}

export type TaskColumnDefinition = {
  id: TaskColumnId
  title: string
  icon: LucideIcon
  accent: string
  description: string
}

export type TaskFilters = {
  query: string
  status: "todos" | TaskStatus
  type: "todos" | TaskType
}
