import { describe, expect, it } from "vitest";
import {
  assertValidAppointmentSlot,
  assertDailyLimitNotExceeded,
  getNextBusinessDay,
} from "@/modules/scheduling/domain/rules";

describe("scheduling domain rules", () => {
  // Brazil is UTC-3, so 08:00 BRT = 11:00 UTC
  it("aceita horário válido pela manhã (08:00 BRT)", () => {
    const start = "2026-07-27T11:00:00.000Z"; // Monday 08:00 BRT
    const end = "2026-07-27T11:30:00.000Z";   // 08:30 BRT
    expect(() => assertValidAppointmentSlot(start, end)).not.toThrow();
  });

  it("aceita horário válido à tarde (14:00 BRT)", () => {
    const start = "2026-07-27T17:00:00.000Z"; // Monday 14:00 BRT
    const end = "2026-07-27T17:30:00.000Z";
    expect(() => assertValidAppointmentSlot(start, end)).not.toThrow();
  });

  it("rejeita fim antes do início", () => {
    expect(() =>
      assertValidAppointmentSlot("2026-07-27T13:00:00.000Z", "2026-07-27T12:00:00.000Z")
    ).toThrow("APPOINTMENT_END_BEFORE_START");
  });

  it("rejeita duração diferente de 30min", () => {
    expect(() =>
      assertValidAppointmentSlot("2026-07-27T11:00:00.000Z", "2026-07-27T12:00:00.000Z")
    ).toThrow("APPOINTMENT_INVALID_DURATION");
  });

  it("rejeita fim de semana (domingo)", () => {
    const start = "2026-07-26T11:00:00.000Z"; // Sunday 08:00 BRT
    const end = "2026-07-26T11:30:00.000Z";
    expect(() => assertValidAppointmentSlot(start, end))
      .toThrow("APPOINTMENT_WEEKEND_NOT_ALLOWED");
  });

  it("rejeita horário fora do expediente (23:00 BRT)", () => {
    const start = "2026-07-28T02:00:00.000Z"; // Tuesday 23:00 BRT
    const end = "2026-07-28T02:30:00.000Z";
    expect(() => assertValidAppointmentSlot(start, end))
      .toThrow("APPOINTMENT_OUTSIDE_BUSINESS_HOURS");
  });

  it("rejeita exceder limite diário", () => {
    expect(() => assertDailyLimitNotExceeded(10))
      .toThrow("APPOINTMENT_DAILY_LIMIT_EXCEEDED");
  });

  it("aceita abaixo do limite diário", () => {
    expect(() => assertDailyLimitNotExceeded(5)).not.toThrow();
  });

  it("próximo dia útil pula sábado e domingo", () => {
    const fri = new Date("2026-07-24T00:00:00.000Z"); // Friday
    const next = getNextBusinessDay(fri);
    expect(next.getUTCDay()).toBe(1); // Monday
    expect(next.toISOString().slice(0, 10)).toBe("2026-07-27");
  });
});
