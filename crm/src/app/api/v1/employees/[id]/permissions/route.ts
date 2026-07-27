import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseEffectivePermissionService } from "@/modules/employee/security/effective-permissions"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const permService = new SupabaseEffectivePermissionService(supabase)
    const { data: assignment } = await supabase.from("employee_assignments")
      .select("department_id, unit_id").eq("employee_id", id).is("ended_at", null).maybeSingle()

    const codes = [
      "employee.read", "employee.create", "employee.update", "employee.assign",
      "employee.auth.link", "employee.auth.disable", "security.session.revoke", "security.audit.view",
      "communication.conversation.assign", "communication.conversation.transfer", "communication.conversation.close",
      "customer.read", "customer.create", "customer.update",
    ]

    const results: { code: string; allowed: boolean }[] = []
    for (const code of codes) {
      const allowed = await permService.hasPermission({
        employeeId: id,
        permissionCode: code,
        departmentId: assignment?.department_id,
        unitId: assignment?.unit_id,
      })
      results.push({ code, allowed })
    }
    return apiOk(results)
  } catch (err: any) {
    return apiError("PERMISSIONS_FETCH_FAILED", err.message, 500)
  }
}
