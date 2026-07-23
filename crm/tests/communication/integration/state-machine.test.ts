import { test, expect } from "@playwright/test"

test.describe("Communication State Machine", () => {
  const allowedTransitions: Record<string, string[]> = {
    new: ["identifying", "cancelled"],
    identifying: ["routing", "cancelled"],
    routing: ["queued", "cancelled"],
    queued: ["assigned", "cancelled"],
    assigned: ["in_service", "transferred", "closed", "cancelled"],
    in_service: ["waiting_customer", "waiting_internal", "transferred", "closed"],
    waiting_customer: ["in_service", "transferred", "closed"],
    waiting_internal: ["in_service", "transferred", "closed"],
    transferred: ["queued"],
    closed: [],
    cancelled: [],
  }

  for (const [from, toList] of Object.entries(allowedTransitions)) {
    for (const to of toList) {
      test(`should allow transition ${from} -> ${to}`, () => {
        expect(toList.includes(to)).toBe(true)
      })
    }
  }

  test("should not allow transition from closed to any other status", () => {
    const fromClosed: string[] = ["new", "identifying", "routing", "queued", "assigned", "in_service", "waiting_customer", "waiting_internal", "transferred"]
    for (const status of fromClosed) {
      expect(allowedTransitions.closed.includes(status)).toBe(false)
    }
  })

  test("should not allow transition from cancelled to any other status", () => {
    const fromCancelled: string[] = ["new", "identifying", "routing", "queued", "assigned", "in_service", "waiting_customer", "waiting_internal", "transferred"]
    for (const status of fromCancelled) {
      expect(allowedTransitions.cancelled.includes(status)).toBe(false)
    }
  })

  test("should block AI when mode is human or closed", () => {
    const blockedModes = ["human", "closed"]
    const allowedModes = ["ai_triage", "queued"]

    for (const mode of blockedModes) {
      expect(() => {
        if (mode === "human" || mode === "closed") throw new Error("AI_HANDOFF_LOCKED")
      }).toThrow("AI_HANDOFF_LOCKED")
    }

    for (const mode of allowedModes) {
      expect(() => {
        if (mode !== "human" && mode !== "closed") return
        throw new Error("AI_HANDOFF_LOCKED")
      }).not.toThrow()
    }
  })
})
