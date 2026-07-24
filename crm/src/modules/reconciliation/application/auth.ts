import type { SupabaseClient } from "@supabase/supabase-js"

export async function extractReconciliationActorContext(db: SupabaseClient): Promise<{ employeeId: string }> {
  const { data: { user } } = await db.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  return { employeeId: user.id }
}
