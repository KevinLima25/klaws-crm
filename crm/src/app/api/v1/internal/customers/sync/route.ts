import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerRepository } from "@/modules/customer/infrastructure/supabase-repository"
import { apiOk, apiError } from "@/modules/customer/api/http"
import { customerSyncPayloadSchema } from "@/modules/customer/integration/sync-contract"
import { normalizeCpf, normalizeEnrollment } from "@/modules/customer/domain/rules"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = customerSyncPayloadSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid sync payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const repo = new SupabaseCustomerRepository(supabase)
    const { sourceSystem, externalId, enrollment, customer, contacts, dependents } = parsed.data

    const { data: existingRef } = await supabase
      .from("customer_integration_references")
      .select("customer_enrollment_id")
      .eq("source_system", sourceSystem)
      .eq("external_id", externalId)
      .maybeSingle()

    if (existingRef) {
      const { data: existingEnrollment } = await supabase
        .from("customer_enrollments")
        .select("customer_id")
        .eq("id", existingRef.customer_enrollment_id)
        .single()
      if (existingEnrollment) {
        return apiOk({ customerId: existingEnrollment.customer_id, status: "already_exists" })
      }
    }

    const { customerId } = await repo.create({
      fullName: customer.fullName,
      cpf: customer.cpf ? normalizeCpf(customer.cpf) : undefined,
      birthDate: customer.birthDate,
      sourceSystem,
    })

    const { enrollmentId } = await repo.createEnrollment({
      customerId,
      enrollmentNumber: normalizeEnrollment(enrollment.enrollmentNumber),
      status: enrollment.status,
      sourceSystem,
      externalId,
    })

    for (const contact of contacts) {
      await supabase.from("customer_contacts").insert({
        customer_id: customerId,
        contact_type: contact.type,
        contact_value: contact.value,
        normalized_value: contact.value.toLowerCase().trim(),
        is_primary: false,
      })
    }

    for (const dependent of dependents) {
      await supabase.from("customer_dependents").insert({
        customer_enrollment_id: enrollmentId,
        full_name: dependent.fullName,
        cpf: dependent.cpf ? normalizeCpf(dependent.cpf) : null,
        birth_date: dependent.birthDate ?? null,
        relationship_type: dependent.relationshipType,
      })
    }

    return apiOk({ customerId, enrollmentId, status: "created" }, 201)
  } catch (err: any) {
    return apiError("SYNC_FAILED", err.message, 500)
  }
}
