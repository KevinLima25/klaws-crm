import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("employee_auth_links").select("*").eq("employee_id", id).maybeSingle()
    if (error) throw error
    return apiOk(data ?? null)
  } catch (err: any) {
    return apiError("AUTH_LINK_FETCH_FAILED", err.message, 500)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { authUserId, mfaRequired } = await request.json()
    const supabase = await createClient()
    const { data, error } = await supabase.from("employee_auth_links").upsert({
      employee_id: id, auth_user_id: authUserId, access_status: "active", mfa_required: mfaRequired ?? false,
    }).select().single()
    if (error) throw error
    return apiOk(data, 201)
  } catch (err: any) {
    return apiError("AUTH_LINK_FAILED", err.message, 500)
  }
}
