import { describe, expect, it } from "vitest";
import {
  assertEnrollmentImmutable,
  maskCpf,
  normalizeEnrollment,
} from "@/modules/customer/domain/rules";

describe("customer domain rules", () => {
  it("normaliza matrícula", () => {
    expect(normalizeEnrollment(" sp599003029 ")).toBe("SP599003029");
  });

  it("bloqueia alteração da matrícula", () => {
    expect(() => assertEnrollmentImmutable("SP599003029", "SP599003030"))
      .toThrow("ENROLLMENT_IMMUTABLE");
  });

  it("mascara CPF", () => {
    expect(maskCpf("00567878805")).toBe("005.***.***-05");
  });
});
