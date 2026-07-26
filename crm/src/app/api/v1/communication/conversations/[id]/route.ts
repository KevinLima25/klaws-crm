import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { extractActorContext } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const actor = await extractActorContext(supabase)

    const { data, error } = await supabase
      .from("communication_conversations")
      .select(`
        id, contact_id, department_id, status, mode,
        opened_at, closed_at, last_message_at, version,
        contact:communication_contacts(id, external_contact_id, phone_e164, display_name),
        messages:communication_messages(id, sender_type, message_type, body_text, created_at, delivery_status)
      `)
      .eq("id", id)
      .order("created_at", { referencedTable: "messages", ascending: true })
      .single()

    if (error) {
      if (error.code === "PGRST116") return apiError("CONVERSATION_NOT_FOUND", "Not found", 404)
      throw error
    }

    return apiOk(data)
  } catch (err: any) {
    return apiError("CONVERSATION_FETCH_FAILED", err.message, 500)
  }
}
