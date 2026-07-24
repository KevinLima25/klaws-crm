import { describe, expect, it } from "vitest";
import {
  isValidReceiptType,
  assertValidReceiptType,
  requiresHumanReview,
  calculateMatchScore,
  isDuplicate,
} from "@/modules/reconciliation/domain/rules";

describe("reconciliation domain rules", () => {
  describe("isValidReceiptType", () => {
    it("aceita pix", () => {
      expect(isValidReceiptType("pix")).toBe(true);
    });

    it("aceita ted", () => {
      expect(isValidReceiptType("ted")).toBe(true);
    });

    it("rejeita tipo inválido", () => {
      expect(isValidReceiptType("credito")).toBe(false);
    });
  });

  describe("assertValidReceiptType", () => {
    it("lança erro para tipo inválido", () => {
      expect(() => assertValidReceiptType("credito")).toThrow("INVALID_RECEIPT_TYPE");
    });

    it("não lança para tipo válido", () => {
      expect(() => assertValidReceiptType("pix")).not.toThrow();
    });
  });

  describe("requiresHumanReview", () => {
    it("requer revisão se score abaixo do threshold", () => {
      expect(requiresHumanReview(80)).toBe(true);
    });

    it("não requer revisão se score atinge threshold", () => {
      expect(requiresHumanReview(90)).toBe(false);
    });
  });

  describe("calculateMatchScore", () => {
    it("calcula score máximo (100) quando todos os critérios batem", () => {
      const score = calculateMatchScore({
        amount: true,
        time: true,
        beneficiary: true,
        enrollment: true,
      });
      expect(score).toBe(100);
    });

    it("calcula score parcial", () => {
      const score = calculateMatchScore({
        amount: true,
        time: false,
        beneficiary: true,
        enrollment: false,
      });
      expect(score).toBe(60);
    });

    it("retorna 0 quando nenhum critério bate", () => {
      const score = calculateMatchScore({
        amount: false,
        time: false,
        beneficiary: false,
        enrollment: false,
      });
      expect(score).toBe(0);
    });
  });

  describe("isDuplicate", () => {
    const receipt = {
      beneficiaryDocument: "123.456.789-00",
      amount: 1500.00,
      occurredAt: "2026-07-27T10:00:00.000Z",
      beneficiaryName: "João Silva",
    };

    it("detecta duplicata por documento + valor + data", () => {
      const existing = [{
        beneficiaryDocument: "123.456.789-00",
        amount: 1500.00,
        occurredAt: "2026-07-27T11:30:00.000Z",
        beneficiaryName: "João Silva",
      }];
      expect(isDuplicate(receipt, existing)).toBe(true);
    });

    it("detecta duplicata por nome + valor + data", () => {
      const existing = [{
        beneficiaryDocument: null,
        amount: 1500.00,
        occurredAt: "2026-07-27T09:00:00.000Z",
        beneficiaryName: "joão silva",
      }];
      expect(isDuplicate(receipt, existing)).toBe(true);
    });

    it("não detecta duplicata se valores diferem", () => {
      const existing = [{
        beneficiaryDocument: "123.456.789-00",
        amount: 2000.00,
        occurredAt: "2026-07-27T10:00:00.000Z",
        beneficiaryName: "João Silva",
      }];
      expect(isDuplicate(receipt, existing)).toBe(false);
    });

    it("não detecta duplicata se datas diferem", () => {
      const existing = [{
        beneficiaryDocument: "123.456.789-00",
        amount: 1500.00,
        occurredAt: "2026-07-28T10:00:00.000Z",
        beneficiaryName: "João Silva",
      }];
      expect(isDuplicate(receipt, existing)).toBe(false);
    });

    it("retorna false se lista vazia", () => {
      expect(isDuplicate(receipt, [])).toBe(false);
    });
  });
});
