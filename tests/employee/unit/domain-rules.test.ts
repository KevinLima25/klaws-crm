import { describe, expect, it } from "vitest";
import {
  assertInternalEnrollmentImmutable,
  assertSupervisorIsValid,
} from "@/modules/employee/domain/rules";

describe("employee domain rules", () => {
  it("bloqueia alteração de matrícula", () => {
    expect(() => assertInternalEnrollmentImmutable("EMP001", "EMP002"))
      .toThrow("INTERNAL_ENROLLMENT_IMMUTABLE");
  });

  it("bloqueia auto supervisão", () => {
    expect(() => assertSupervisorIsValid("1", "1"))
      .toThrow("EMPLOYEE_CANNOT_SUPERVISE_SELF");
  });
});
