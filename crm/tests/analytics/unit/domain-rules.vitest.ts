import { describe, expect, it } from "vitest";
import {
  isValidValueType,
  assertValidValueType,
  isValidScopeType,
  assertValidScopeType,
  calculatePeriodRange,
} from "@/modules/analytics/domain/rules";

describe("analytics domain rules", () => {
  describe("isValidValueType", () => {
    it("aceita numeric", () => {
      expect(isValidValueType("numeric")).toBe(true);
    });

    it("rejeita tipo inválido", () => {
      expect(isValidValueType("boolean")).toBe(false);
    });
  });

  describe("assertValidValueType", () => {
    it("lança erro para tipo inválido", () => {
      expect(() => assertValidValueType("boolean")).toThrow("INVALID_VALUE_TYPE");
    });
  });

  describe("isValidScopeType", () => {
    it("aceita scope válido", () => {
      expect(isValidScopeType("employee")).toBe(true);
    });

    it("rejeita scope inválido", () => {
      expect(isValidScopeType("company")).toBe(false);
    });
  });

  describe("assertValidScopeType", () => {
    it("lança erro para scope inválido", () => {
      expect(() => assertValidScopeType("company")).toThrow("INVALID_SCOPE_TYPE");
    });
  });

  describe("calculatePeriodRange", () => {
    it("calcula período today", () => {
      const result = calculatePeriodRange("today");
      expect(result.start).toBeDefined();
      expect(result.end).toBeDefined();
      const start = new Date(result.start);
      const end = new Date(result.end);
      expect(end.getTime() - start.getTime()).toBe(86400000);
    });

    it("calcula período month", () => {
      const result = calculatePeriodRange("month");
      expect(result.start).toContain("-01T");
    });

    it("lança erro para período inválido", () => {
      expect(() => calculatePeriodRange("year")).toThrow("INVALID_PERIOD");
    });
  });
});
