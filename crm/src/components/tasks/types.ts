import type { LucideIcon } from "lucide-react"

export type TaskRole = "usuario" | "lider" | "admin_financeiro"

export type TaskType = "cancelamento" | "indicacao" | "chamado"

export type TaskColumnId = "cancelamentos" | "indicacoes" | "chamados" | "finalizados"

export const FIXED_FRANCHISE_NAME = "CARTAO DE CAMPINAS SUL" as const

export const CANCELLATION_EXTERNAL_FIELDS = {
  attendantName: "TICKET.atendente_retencao_ativa",
  memberFullName: "TICKET.nome_do_contato",
  email: "email",
  membershipId: "TICKET.id_matricula",
  mobilePhone: "TICKET.numero_de_telefone_celular",
  phone: "phone",
  franchise: "TICKET.franquia_contato_concilia_o",
} as const

export const CANCELLATION_EXTERNAL_SELECTORS = {
  attendantName: `[name="${CANCELLATION_EXTERNAL_FIELDS.attendantName}"]`,
  memberFullName: `[name="${CANCELLATION_EXTERNAL_FIELDS.memberFullName}"]`,
  email: `[name="${CANCELLATION_EXTERNAL_FIELDS.email}"]`,
  membershipId: `[name="${CANCELLATION_EXTERNAL_FIELDS.membershipId}"]`,
  mobilePhone: `[name="${CANCELLATION_EXTERNAL_FIELDS.mobilePhone}"]`,
  phone: `[name="${CANCELLATION_EXTERNAL_FIELDS.phone}"]`,
  franchise: `[name="${CANCELLATION_EXTERNAL_FIELDS.franchise}"]`,
} as const

export type CancellationTaskFormData = {
  attendantName: string
  memberFullName: string
  email: string
  membershipId: string
  mobilePhone?: string
  phone?: string
  franchise: typeof FIXED_FRANCHISE_NAME
}

export type ReferralTaskFormData = {
  referrerName: string
  referrerCpf: string
  completedMembershipId: string
  pixKey: string
  useCpfAsPixKey: boolean
  sellerId: string
  sellerName: string
}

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
  cancellationData?: CancellationTaskFormData
  referralData?: ReferralTaskFormData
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
