import { describe, expect, it } from "vitest";
import { createAuthName, createPassword } from "./strings";

describe("EAP password", () => {
  it("is 50 characters of letters, digits and underscores", () => {
    for (let i = 0; i < 200; i++) {
      expect(createPassword({})).toMatch(/^[A-Za-z0-9_]{50}$/);
    }
  });

  it("contains an underscore, two digits, two lowercase and one uppercase letter", () => {
    for (let i = 0; i < 200; i++) {
      const password = createPassword({});
      expect(password).toMatch(/_/);
      expect(password.match(/[0-9]/g)?.length).toBeGreaterThanOrEqual(2);
      expect(password.match(/[a-z]/g)?.length).toBeGreaterThanOrEqual(2);
      expect(password.match(/[A-Z]/g)?.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("differs between calls", () => {
    expect(createPassword({})).not.toBe(createPassword({}));
  });
});

describe("EAP identity", () => {
  it("is the username, a dot and a 25 character suffix without underscores", () => {
    for (let i = 0; i < 200; i++) {
      expect(createAuthName("jane.doe")).toMatch(
        /^jane\.doe\.[A-Za-z0-9]{25}$/
      );
    }
  });

  it("differs between calls", () => {
    expect(createAuthName("jane.doe")).not.toBe(createAuthName("jane.doe"));
  });
});
