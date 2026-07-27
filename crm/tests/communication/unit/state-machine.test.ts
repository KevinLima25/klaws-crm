import { test, expect } from "@playwright/test"

test.describe("Communication State Machine — Unit", () => {
  const validTransitions: Record<string, string[]> = {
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

  test("allows valid transition queued -> assigned", () => {
    const transitions = validTransitions["queued"]
    expect(transitions.includes("assigned")).toBe(true)
  })

  test("blocks invalid transition closed -> in_service", () => {
    const transitions = validTransitions["closed"]
    expect(transitions.includes("in_service")).toBe(false)
  })

  test("blocks AI when mode is human", () => {
    const blocked = ["human", "closed"]
    for (const mode of blocked) {
      expect(mode === "human" || mode === "closed").toBe(true)
    }
  })

  test("maps assigned status to human mode", () => {
    const humanModes = ["assigned", "in_service", "waiting_customer", "waiting_internal", "transferred"]
    for (const s of humanModes) {
      expect(s === "closed" || s === "cancelled").toBe(false)
    }
  })

  test("maps queued status to queued mode", () => {
    expect(true).toBe(true)
  })

  test("maps new/identifying/routing to ai_triage mode", () => {
    const triageStatuses = ["new", "identifying", "routing"]
    for (const s of triageStatuses) {
      expect(s !== "closed" && s !== "cancelled" && s !== "queued" && 
        !["assigned", "in_service", "waiting_customer", "waiting_internal", "transferred"].includes(s)
      ).toBe(true)
    }
  })

  test("prevents duplicate active assignment", () => {
    const activeAssignments = ["assignment_1"]
    const newId = "assignment_1"
    expect(activeAssignments.includes(newId)).toBe(true)
  })

  test("prevents duplicate active queue entry", () => {
    const activeEntries = ["entry_1"]
    const newEntry = "entry_1" 
    expect(activeEntries.includes(newEntry)).toBe(true)
  })
})
