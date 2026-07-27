import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmployeeRepository, EmployeeSearchInput } from "../application/contracts";
import { normalizeEnrollment } from "../domain/rules";

export class SupabaseEmployeeRepository implements EmployeeRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: EmployeeSearchInput) {
    throw new Error("NOT_IMPLEMENTED");
  }

  async getById(id: string) {
    throw new Error(`NOT_IMPLEMENTED:${id}`);
  }

  async create(input: {
    internalEnrollment: string;
    fullName: string;
    cpf?: string;
    corporateEmail: string;
    phone?: string;
    hiredAt?: string;
  }) {
    const { data, error } = await this.db.from("employees").insert({
      internal_enrollment: normalizeEnrollment(input.internalEnrollment),
      full_name: input.fullName,
      cpf: input.cpf?.replace(/\D/g, "") ?? null,
      corporate_email: input.corporateEmail.trim().toLowerCase(),
      phone: input.phone ?? null,
      hired_at: input.hiredAt ?? null,
    }).select("id").single();

    if (error) throw error;
    return { employeeId: data.id as string };
  }

  async createAssignment(input: {
    employeeId: string;
    roleId: string;
    departmentId: string;
    unitId: string;
    supervisorEmployeeId?: string;
    reason?: string;
    actorEmployeeId: string;
  }) {
    throw new Error("NOT_IMPLEMENTED");
  }

  async revokeSession(input: {
    employeeId: string;
    sessionId: string;
    reason: string;
    actorEmployeeId: string;
  }) {
    throw new Error("NOT_IMPLEMENTED");
  }
}
