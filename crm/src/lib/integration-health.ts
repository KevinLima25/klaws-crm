// Integration health check utilities
// Used by /api/v1/health and monitoring scripts

export interface IntegrationStatus {
  name: string
  status: "ok" | "degraded" | "down"
  lastCheck: string
  latencyMs?: number
  error?: string
}

export async function checkSupabase(): Promise<IntegrationStatus> {
  const start = Date.now()
  try {
    const res = await fetch("https://wbmljquydsatacqerlzv.supabase.co/rest/v1/")
    return {
      name: "Supabase",
      status: res.ok ? "ok" : "degraded",
      lastCheck: new Date().toISOString(),
      latencyMs: Date.now() - start,
    }
  } catch (err: unknown) {
    return {
      name: "Supabase",
      status: "down",
      lastCheck: new Date().toISOString(),
      error: err instanceof Error ? err.message : "unknown",
    }
  }
}

export async function checkN8n(): Promise<IntegrationStatus> {
  const start = Date.now()
  try {
    const res = await fetch("http://n8n:5678/healthz", { signal: AbortSignal.timeout(3000) })
    return {
      name: "n8n",
      status: res.ok ? "ok" : "degraded",
      lastCheck: new Date().toISOString(),
      latencyMs: Date.now() - start,
    }
  } catch (err: unknown) {
    return {
      name: "n8n",
      status: "down",
      lastCheck: new Date().toISOString(),
      error: err instanceof Error ? err.message : "unknown",
    }
  }
}

export async function checkOcr(): Promise<IntegrationStatus> {
  const start = Date.now()
  try {
    const res = await fetch("http://ocr-service:3002/health", { signal: AbortSignal.timeout(3000) })
    return {
      name: "OCR",
      status: res.ok ? "ok" : "degraded",
      lastCheck: new Date().toISOString(),
      latencyMs: Date.now() - start,
    }
  } catch (err: unknown) {
    return {
      name: "OCR",
      status: "down",
      lastCheck: new Date().toISOString(),
      error: err instanceof Error ? err.message : "unknown",
    }
  }
}

export async function checkWaha(): Promise<IntegrationStatus> {
  const start = Date.now()
  try {
    const res = await fetch("http://waha:3000/health", {
      headers: { "x-api-key": "klaws-waha-api-key-2026" },
      signal: AbortSignal.timeout(3000),
    })
    return {
      name: "WAHA",
      status: res.ok ? "ok" : "degraded",
      lastCheck: new Date().toISOString(),
      latencyMs: Date.now() - start,
    }
  } catch (err: unknown) {
    return {
      name: "WAHA",
      status: "down",
      lastCheck: new Date().toISOString(),
      error: err instanceof Error ? err.message : "unknown",
    }
  }
}
