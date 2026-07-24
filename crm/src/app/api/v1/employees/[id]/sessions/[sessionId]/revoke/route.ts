import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseEmployeeRepository } from "@/modules/employee/infrastructure/supabase-repository"
import { SupabaseEffectivePermissionService } from "@/modules/employee/security/effective-permissions"
import { resolveEmployeeContext } from "@/modules/employee/auth/resolve-employee-context"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function POST(request: Request, { params }: { params: Promise<{ id: string; sessionId: string }> }) {
  try {
    const { id, sessionId } = await params
    const { reason } = await request.json()
    const supabase = await createClient()
    const actor = await resolveEmployeeContext(supabase)

    if (actor.employeeId !== id) {
      const perms = new SupabaseEffectivePermissionService(supabase)
      const allowed = await perms.hasPermission({
        employeeId: actor.employeeId,
        permissionCode: "security.session.revoke",
      })
      if (!allowed) return apiError("EMPLOYEE_ACCESS_DENIED", "Apenas líderes podem revogar sessões de outros", 403)
    }

    const repo = new SupabaseEmployeeRepository(supabase)
    await repo.revokeSession({ employeeId: id, sessionId, reason: reason ?? "Revogado por administrador", actorEmployeeId: actor.employeeId })
    return apiOk({ status: "revoked" })
  } catch (err: any) {
    return apiError("SESSION_REVOKE_FAILED", err.message, 500)
  }
}
