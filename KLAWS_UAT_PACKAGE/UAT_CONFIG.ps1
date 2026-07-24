$UatConfig = @{
  ProjectRoot = "C:\KLAWS"
  CrmRoot = "C:\KLAWS\crm"
  ResultsRoot = "C:\KLAWS\audit-results"

  # Porta oficial atual do CRM
  CrmBaseUrl = "http://localhost:3001"

  # O n8n gerencia credenciais de Google Calendar, Google Drive,
  # Supabase service role e Gemini.
  IntegrationsManagedByN8n = @(
    "GOOGLE_CALENDAR",
    "GOOGLE_DRIVE",
    "SUPABASE_SERVICE_ROLE",
    "GEMINI"
  )

  # Variáveis realmente esperadas no ambiente do CRM.
  RequiredCrmVariables = @(
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY"
  )

  # Variáveis opcionais no CRM porque a integração pode estar no n8n.
  OptionalCrmVariables = @(
    "GOOGLE_DRIVE_FOLDER_ID",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "N8N_WEBHOOK_URL",
    "WAHA_BASE_URL"
  )
}
