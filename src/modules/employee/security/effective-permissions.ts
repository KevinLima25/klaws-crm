import type { SupabaseClient } from "@supabase/supabase-js";
import type { EffectivePermissionService } from "../application/contracts";

export class SupabaseEffectivePermissionService implements EffectivePermissionService {
  constructor(private readonly db: SupabaseClient) {}

  async hasPermission(input: {
    employeeId: string;
    permissionCode: string;
    departmentId?: string;
    unitId?: string;
  }): Promise<boolean> {
    // Resolver:
    // funcionário ativo + atribuição ativa + cargo ativo + role_permissions + escopo.
    // SUPER ADMIN técnico não recebe permissão operacional implicitamente.
    throw new Error("NOT_IMPLEMENTED");
  }
}
