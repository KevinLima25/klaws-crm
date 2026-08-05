"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/page-header"
import { mockTasks, taskColumns, taskRoleDescriptions, taskRoleLabels } from "./mock-data"
import { TaskColumn } from "./task-column"
import { TaskCreateDialog } from "./task-create-dialog"
import { TaskDetails } from "./task-details"
import { TaskFilters } from "./task-filters"
import { TaskRolePreview } from "./task-role-preview"
import type { Task, TaskFilters as TaskFiltersType, TaskRole, TaskStatus } from "./types"

type CurrentUserPreview = {
  name: string
  cargo: string
  teamId: string
}

function roleFromCargo(cargo: string): TaskRole {
  const upper = cargo.toUpperCase()
  if (upper.includes("ADMIN") || upper.includes("GERENTE") || upper.includes("FINANCEIRO") || upper.includes("ASSISTENTE")) return "admin_financeiro"
  if (upper.includes("LIDER") || upper.includes("LÍDER") || upper.includes("COORDENADOR") || upper.includes("SUPERVISOR")) return "lider"
  return "usuario"
}

export function TaskBoard() {
  const [role, setRole] = useState<TaskRole>("usuario")
  const [currentUser, setCurrentUser] = useState<CurrentUserPreview>({ name: "Ana Costa", cargo: "", teamId: "alpha" })
  const [tasks, setTasks] = useState<Task[]>(mockTasks)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [filters, setFilters] = useState<TaskFiltersType>({ query: "", status: "todos", type: "todos" })

  useEffect(() => {
    let cancelled = false
    fetch("/api/me")
      .then((response) => response.ok ? response.json() : null)
      .then((data: { name?: string; cargo?: string } | null) => {
        if (cancelled || !data) return
        const nextRole = roleFromCargo(data.cargo ?? "")
        setCurrentUser({ name: data.name || "Ana Costa", cargo: data.cargo ?? "", teamId: "alpha" })
        setRole(nextRole)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const visibleColumns = useMemo(() => {
    if (role === "usuario") return taskColumns.filter((column) => column.id !== "chamados")
    return taskColumns
  }, [role])

  const visibleTasks = useMemo(() => {
    const query = filters.query.trim().toLowerCase()
    return tasks.filter((task) => {
      if (role === "usuario" && task.createdBy !== currentUser.name) return false
      if (role === "lider" && task.teamId !== currentUser.teamId) return false
      if (filters.status !== "todos" && task.status !== filters.status) return false
      if (filters.type !== "todos" && task.type !== filters.type) return false
      if (!query) return true
      return [task.title, task.description, task.createdBy, task.matricula, task.protocol, task.recipientName, task.customerName, task.category]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(query))
    })
  }, [currentUser.name, currentUser.teamId, filters, role, tasks])

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? null
  const canCreateTask = role === "usuario" || role === "lider" || role === "admin_financeiro"

  function handleStatusChange(taskId: string, status: TaskStatus) {
    setTasks((current) => current.map((task) => {
      if (task.id !== taskId) return task
      const nextColumn = status === "Finalizado" ? "finalizados" : task.column
      const now = new Date().toISOString()
      return {
        ...task,
        status,
        column: nextColumn,
        completedAt: status === "Finalizado" ? now : task.completedAt,
        protocol: status === "Aguardando abertura" && !task.protocol ? `TODOS-2026-${Math.floor(100000 + Math.random() * 899999)}` : task.protocol,
        timeline: [
          ...task.timeline,
          { id: `local-tl-${taskId}-${Date.now()}`, at: now, user: taskRoleLabels[role], action: "Status alterado", details: `Status alterado localmente para ${status}.`, tone: status === "Reprovada" || status === "Falha na automação" ? "danger" : "success" },
        ],
      }
    }))
  }

  function handleRefreshMocks() {
    setTasks(mockTasks)
    setSelectedTaskId(null)
  }

  return (
    <div className="min-h-full bg-[#131520] p-4 text-slate-100 sm:p-6 lg:p-8">
      <PageHeader
        title="Tarefas"
        description={taskRoleDescriptions[role]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#2a2d42] bg-[#171928] px-3 py-2 text-xs font-semibold text-slate-300">{visibleTasks.length} tarefas</span>
            <Button type="button" variant="outline" onClick={handleRefreshMocks} className="border-[#2a2d42] bg-[#171928] text-slate-200 hover:bg-[#202337]" aria-label="Restaurar mocks iniciais"><RotateCcw className="h-4 w-4" /> Restaurar</Button>
            {canCreateTask && <Button type="button" onClick={() => setCreateOpen(true)} className="bg-indigo-500 text-white hover:bg-indigo-400" aria-label="Criar nova tarefa mockada"><Plus className="h-4 w-4" /> Nova tarefa</Button>}
          </div>
        }
      />

      <div className="space-y-4">
        <TaskRolePreview role={role} currentUser={currentUser} onRoleChange={setRole} />
        <TaskFilters filters={filters} onChange={setFilters} onRefresh={handleRefreshMocks} />
      </div>

      <div className="mt-5 max-w-full overflow-x-auto pb-3">
        <div
          className="grid h-[calc(100dvh-330px)] min-h-[390px] max-h-[720px] min-w-max gap-4 lg:min-w-0"
          style={{ gridTemplateColumns: `repeat(${visibleColumns.length}, minmax(280px, 1fr))` }}
        >
          {visibleColumns.map((column) => {
            return (
              <TaskColumn
                key={column.id}
                column={column}
                tasks={visibleTasks.filter((task) => task.column === column.id)}
                onOpenTask={(task) => setSelectedTaskId(task.id)}
              />
            )
          })}
        </div>
      </div>

      <TaskDetails task={selectedTask} role={role} onClose={() => setSelectedTaskId(null)} onStatusChange={handleStatusChange} />
      <TaskCreateDialog key={currentUser.name} open={createOpen} role={role} currentUserName={currentUser.name} onClose={() => setCreateOpen(false)} onCreate={(task) => setTasks((current) => [task, ...current])} />
    </div>
  )
}
