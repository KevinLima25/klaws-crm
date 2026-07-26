import { describe, expect, it } from "vitest"
import {
  assertAiMayRespond,
  assertStatusTransition,
  modeForStatus,
} from "@/modules/communication/domain/state-machine"

describe("communication state machine", () => {
  it("permite transição válida", () => {
    expect(() => assertStatusTransition("queued", "assigned")).not.toThrow()
  })

  it("bloqueia transição inválida", () => {
    expect(() => assertStatusTransition("closed", "in_service")).toThrow(
      "INVALID_STATE_TRANSITION",
    )
  })

  it("bloqueia IA após handoff", () => {
    expect(() => assertAiMayRespond("human")).toThrow("AI_HANDOFF_LOCKED")
  })

  it("mapeia estado atribuído para modo humano", () => {
    expect(modeForStatus("assigned")).toBe("human")
  })

  it("mapeia closed para modo closed", () => {
    expect(modeForStatus("closed")).toBe("closed")
  })

  it("mapeia queued para modo queued", () => {
    expect(modeForStatus("queued")).toBe("queued")
  })

  it("mapeia new para ai_triage", () => {
    expect(modeForStatus("new")).toBe("ai_triage")
  })
})
