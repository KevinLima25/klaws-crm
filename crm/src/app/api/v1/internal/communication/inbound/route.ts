import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseCommunicationRepository } from "@/modules/communication/infrastructure/supabase-repository"
import { CommunicationService } from "@/modules/communication/application/service"
import { SupabaseAuthorizationService } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"
import { inboundCommunicationEventSchema } from "@/modules/communication/schemas"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = inboundCommunicationEventSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid inbound event payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const repo = new SupabaseCommunicationRepository(supabase)
    const auth = new SupabaseAuthorizationService(supabase)
    const service = new CommunicationService(repo, auth)

    const result = await service.receiveInbound(parsed.data)
    return apiOk(result, 201)
  } catch (err: any) {
    return apiError("INBOUND_FAILED", err.message, 500)
  }
}
