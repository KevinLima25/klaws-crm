import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/communication/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("communication_queue_entries")
      .select(`
        id, status, priority, entered_at,
        conversation:communication_conversations(
          id, contact_id, department_id, status, mode, last_message_at
        )
      `)
      .eq("queue_id", id)
      .in("status", ["waiting", "assigned"])
      .order("priority", { ascending: false })
      .order("entered_at", { ascending: true })

    if (error) throw error
    return apiOk(data)
  } catch (err: any) {
    return apiError("QUEUE_CONVERSATIONS_FAILED", err.message, 500)
  }
}
