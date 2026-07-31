import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("customer_contacts").select("*").eq("customer_id", id).is("archived_at", null).order("is_primary", { ascending: false })
    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("CONTACTS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const supabase = await createClient()
    const { data, error } = await supabase.from("customer_contacts").insert({ customer_id: id, ...body }).select().single()
    if (error) throw error
    return apiOk(data, 201)
  } catch (err: unknown) {
    return apiError("CONTACT_CREATE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
