import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  CustomerRepository,
  CustomerSearchInput,
} from "../application/contracts"
import type { CustomerSummary } from "../types"
import {
  normalizeCpf,
  normalizeEnrollment,
} from "../domain/rules"

export class SupabaseCustomerRepository implements CustomerRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: CustomerSearchInput) {
    const limit = Math.min(input.limit ?? 50, 200)
    const offset = input.offset ?? 0

    if (input.enrollment) {
      const { data } = await this.db
        .from("customer_enrollments")
        .select("customer_id")
        .eq("enrollment_number", normalizeEnrollment(input.enrollment))
        .maybeSingle()
      if (data) {
        return this.getSummariesByIds([data.customer_id])
      }
    }

    if (input.cpf) {
      const clean = normalizeCpf(input.cpf)
      const { data } = await this.db
        .from("customers")
        .select("id")
        .eq("cpf", clean)
        .maybeSingle()
      if (data) {
        return this.getSummariesByIds([data.id])
      }
    }

    if (input.phone) {
      const clean = input.phone.replace(/\D/g, "")
      const { data } = await this.db
        .from("customer_contacts")
        .select("customer_id")
        .or(`contact_value.ilike.%${clean}%,normalized_value.ilike.%${clean}%`)
        .limit(limit)
      if (data && data.length > 0) {
        return this.getSummariesByIds(data.map((r: Record<string, unknown>) => r.customer_id as string))
      }
    }

    if (input.email) {
      const { data } = await this.db
        .from("customer_contacts")
        .select("customer_id")
        .eq("contact_type", "email")
        .ilike("normalized_value", input.email.trim().toLowerCase())
        .limit(limit)
      if (data && data.length > 0) {
        return this.getSummariesByIds(data.map((r: Record<string, unknown>) => r.customer_id as string))
      }
    }

    if (input.name) {
      const { data } = await this.db
        .from("customers")
        .select("id")
        .textSearch("full_name", input.name, { type: "websearch" })
        .limit(limit)
        .range(offset, offset + limit - 1)
      if (data && data.length > 0) {
        return this.getSummariesByIds(data.map((r: Record<string, unknown>) => r.id as string))
      }
    }

    return []
  }

  async getById(id: string) {
    const { data, error } = await this.db
      .from("customers")
      .select(`
        *,
        enrollments:customer_enrollments(*),
        contacts:customer_contacts(*),
        addresses:customer_addresses(*),
        dependents:customer_dependents(*),
        documents:customer_documents(*),
        notes:customer_notes(*),
        status_history:customer_status_history(*)
      `)
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === "PGRST116") return null
      throw error
    }
    return data
  }

  async create(input: {
    fullName: string
    socialName?: string
    cpf?: string
    birthDate?: string
    sourceSystem: string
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
      .single()

    if (error) throw error
    return { customerId: data.id as string }
  }

  async createEnrollment(input: {
    customerId: string
    enrollmentNumber: string
    status: string
    sourceSystem: string
    externalId?: string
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
      .single()

    if (error) throw error
    return { enrollmentId: data.id as string }
  }

  async changeStatus(input: {
    customerId: string
    nextStatus: string
    reason: string
    actorEmployeeId: string
    sourceSystem: string
  }) {
    const { data, error } = await this.db.rpc("change_customer_status", {
      p_customer_id: input.customerId,
      p_new_status: input.nextStatus,
      p_reason: input.reason,
      p_actor_employee_id: input.actorEmployeeId,
      p_source_system: input.sourceSystem,
    })
    if (error) throw error
    return data as void
  }

  private async getSummariesByIds(ids: string[]) {
    if (ids.length === 0) return []

    const { data } = await this.db
      .from("customers")
      .select(`
        id, full_name, social_name, cpf, status,
        primary_enrollment:customer_enrollments!inner(
          enrollment_number
        ),
        primary_phone:customer_contacts!inner(
          contact_value
        )
      `)
      .in("id", ids)
      .limit(ids.length)

    if (!data) return []

    return data.map((row: Record<string, unknown>) => ({
      id: row.id as string,
      fullName: row.full_name as string,
      socialName: (row.social_name as string | null) ?? null,
      maskedCpf: row.cpf
        ? `${(row.cpf as string).slice(0, 3)}.***.***-${(row.cpf as string).slice(-2)}`
        : null,
      status: row.status as string,
      primaryEnrollment: ((row.primary_enrollment as Record<string, unknown>)?.enrollment_number as string) ?? null,
      primaryPhone: ((row.primary_phone as Record<string, unknown>)?.contact_value as string) ?? null,
    })) as CustomerSummary[]
  }
}
