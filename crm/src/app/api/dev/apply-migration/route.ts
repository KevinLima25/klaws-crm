import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import fs from "fs"
import path from "path"

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available outside development" }, { status: 403 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 500 })
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const migrationPath = path.join(process.cwd(), "supabase", "migrations", "00010_communication_core.sql")

  if (!fs.existsSync(migrationPath)) {
    return NextResponse.json({ error: "Migration file not found" }, { status: 404 })
  }

  const sql = fs.readFileSync(migrationPath, "utf-8")

  const statements = sql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"))

  let applied = 0
  const errors: { index: number; sql: string; message: string }[] = []

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i] + ";"
    try {
      const { error } = await admin.rpc("exec_sql", { query: stmt })
      if (error) {
        errors.push({ index: i, sql: stmt.substring(0, 80), message: error.message })
      } else {
        applied++
      }
    } catch {
      errors.push({ index: i, sql: stmt.substring(0, 80), message: "Execution failed" })
    }
  }

  return NextResponse.json({
    applied,
    total: statements.length,
    errors: errors.length > 0 ? errors : undefined,
    message: errors.length === 0 ? "Migration applied successfully" : "Migration applied with errors",
  })
}
