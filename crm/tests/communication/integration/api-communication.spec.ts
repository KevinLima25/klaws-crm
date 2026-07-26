import { test, expect } from "@playwright/test"

test.describe("Communication API", () => {
  test("GET /api/v1/communication/queues should return queue list", async ({ request }) => {
    const res = await request.get("/api/v1/communication/queues")
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body.data).toBeDefined()
    expect(Array.isArray(body.data)).toBe(true)
  })

  test("GET /api/v1/communication/conversations/:id should return 401 without auth", async ({ request }) => {
    const res = await request.get("/api/v1/communication/conversations/00000000-0000-0000-0000-000000000000")
    expect(res.status()).toBe(401)
  })

  test("POST /api/v1/communication/conversations/:id/assign should return 401 without auth", async ({ request }) => {
    const res = await request.post("/api/v1/communication/conversations/00000000-0000-0000-0000-000000000000/assign", {
      data: { employeeId: "00000000-0000-0000-0000-000000000000", idempotencyKey: "test-idemp-001" },
    })
    expect(res.status()).toBe(401)
  })

  test("POST /api/v1/communication/conversations/:id/messages should return 401 without auth", async ({ request }) => {
    const res = await request.post("/api/v1/communication/conversations/00000000-0000-0000-0000-000000000000/messages", {
      data: { idempotencyKey: "test-msg-001", type: "text", text: "test" },
    })
    expect(res.status()).toBe(401)
  })

  test("POST /api/v1/communication/conversations/:id/transfer should return 401 without auth", async ({ request }) => {
    const res = await request.post("/api/v1/communication/conversations/00000000-0000-0000-0000-000000000000/transfer", {
      data: { destinationQueueId: "00000000-0000-0000-0000-000000000000", reason: "test", idempotencyKey: "test-trf-001" },
    })
    expect(res.status()).toBe(401)
  })

  test("POST /api/v1/communication/conversations/:id/close should return 401 without auth", async ({ request }) => {
    const res = await request.post("/api/v1/communication/conversations/00000000-0000-0000-0000-000000000000/close", {
      data: { reason: "test", classification: "resolvido", idempotencyKey: "test-cls-001" },
    })
    expect(res.status()).toBe(401)
  })
})
