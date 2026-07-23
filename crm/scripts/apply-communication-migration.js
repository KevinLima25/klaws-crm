require("dotenv").config({ path: require("path").resolve(__dirname, "..", ".env.local") });
const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");
const path = require("path");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing Supabase credentials. Check .env.local");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const migrationPath = path.resolve(__dirname, "..", "supabase", "migrations", "00010_communication_core.sql");
const sql = fs.readFileSync(migrationPath, "utf-8");

async function main() {
  console.log("Applying communication migration...");
  const { error } = await admin.rpc("exec_sql", { sql });

  if (error) {
    if (error.message?.includes("function exec_sql") || error.message?.includes("is not found")) {
      console.log("exec_sql RPC not available. Trying raw SQL via REST...");
      const { error: restError } = await admin.from("_exec_sql").select("*").limit(1);
      if (restError) {
        console.log("Direct SQL execution not available. Migration file created at:");
        console.log(migrationPath);
        console.log("Apply it manually via Supabase Dashboard SQL Editor.");
        console.log("SQL length:", sql.length, "chars");
        process.exit(0);
      }
    }
    console.error("Migration error:", error.message);
    process.exit(1);
  }

  console.log("Migration applied successfully!");
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
