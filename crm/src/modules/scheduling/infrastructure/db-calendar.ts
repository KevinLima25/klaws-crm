import { randomUUID } from "node:crypto"
import { createClient } from "@supabase/supabase-js"

const BUCKET = "documents"
const PREFIX = "calendar_events"

export class DbCalendarAdapter {
  private readonly admin: ReturnType<typeof createClient>

  constructor() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) throw new Error("Missing Supabase credentials")
    this.admin = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }

  async createEvent(input: {
    summary: string
    start: string
    end: string
  }): Promise<{ eventId: string }> {
    const eventId = randomUUID()
    const filePath = `${PREFIX}/${eventId}.json`
    const content = JSON.stringify({
      summary: input.summary,
      start: input.start,
      end: input.end,
      createdAt: new Date().toISOString(),
    })
    const { error } = await this.admin.storage
      .from(BUCKET)
      .upload(filePath, Buffer.from(content, "utf-8"), {
        contentType: "application/json",
        upsert: false,
      })
    if (error) throw new Error(`calendar_create_failed:${error.message}`)
    return { eventId }
  }

  async deleteEvent(eventId: string): Promise<void> {
    const filePath = `${PREFIX}/${eventId}.json`
    const { error } = await this.admin.storage
      .from(BUCKET)
      .remove([filePath])
    if (error) throw new Error(`calendar_delete_failed:${error.message}`)
  }
}
