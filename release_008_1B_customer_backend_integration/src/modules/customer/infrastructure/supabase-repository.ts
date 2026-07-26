import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CustomerRepository,
  CustomerSearchInput,
} from "../application/contracts";
import {
  normalizeCpf,
  normalizeEnrollment,
} from "../domain/rules";

export class SupabaseCustomerRepository implements CustomerRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: CustomerSearchInput) {
    // Implementar por prioridade:
    // matrícula exata > CPF exato > telefone exato > e-mail exato > nome aproximado.
    throw new Error("NOT_IMPLEMENTED");
  }

  async getById(id: string) {
    throw new Error(`NOT_IMPLEMENTED:${id}`);
  }

  async create(input: {
    fullName: string;
    socialName?: string;
    cpf?: string;
    birthDate?: string;
    sourceSystem: string;
  }) {
    const { data, error } = await this.db
      .from("customers")
      .insert({
        full_name: input.fullName,
        social_name: input.socialName ?? null,
        cpf: input.cpf ? normalizeCpf(input.cpf) : null,
        birth_date: input.birthDate ?? null,
        source_system: input.sourceSystem,
      })
      .select("id")
      .single();

    if (error) throw error;
    return { customerId: data.id as string };
  }

  async createEnrollment(input: {
    customerId: string;
    enrollmentNumber: string;
    status: string;
    sourceSystem: string;
    externalId?: string;
  }) {
    const { data, error } = await this.db
      .from("customer_enrollments")
      .insert({
        customer_id: input.customerId,
        enrollment_number: normalizeEnrollment(input.enrollmentNumber),
        status: input.status,
        source_system: input.sourceSystem,
        external_id: input.externalId ?? null,
      })
      .select("id")
      .single();

    if (error) throw error;
    return { enrollmentId: data.id as string };
  }

  async changeStatus(input: {
    customerId: string;
    nextStatus: string;
    reason: string;
    actorEmployeeId: string;
    sourceSystem: string;
  }) {
    const { error } = await this.db.rpc("change_customer_status", {
      p_customer_id: input.customerId,
      p_new_status: input.nextStatus,
      p_reason: input.reason,
      p_actor_employee_id: input.actorEmployeeId,
      p_source_system: input.sourceSystem,
    });
    if (error) throw error;
  }
}
