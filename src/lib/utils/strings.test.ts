import { describe, expect, it } from "vitest";
import { createEapIdentity, createEapPassword } from "./strings";

describe("EAP password", () => {
  it("is 50 characters of letters, digits and underscores", () => {
    for (let i = 0; i < 200; i++) {
      expect(createEapPassword({})).toMatch(/^[A-Za-z0-9_]{50}$/);
    }
  });

  it("contains an underscore, two digits, two lowercase and one uppercase letter", () => {
    for (let i = 0; i < 200; i++) {
      const password = createEapPassword({});
      expect(password).toMatch(/_/);
      expect(password.match(/[0-9]/g)?.length).toBeGreaterThanOrEqual(2);
      expect(password.match(/[a-z]/g)?.length).toBeGreaterThanOrEqual(2);
      expect(password.match(/[A-Z]/g)?.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("differs between calls", () => {
    expect(createEapPassword({})).not.toBe(createEapPassword({}));
  });
});

describe("EAP identity", () => {
  it("is the username, a dot and a 25 character suffix without underscores", () => {
    for (let i = 0; i < 200; i++) {
      expect(createEapIdentity("jane.doe")).toMatch(/^jane\.doe\.[A-Za-z0-9]{25}$/);
    }
  });

  it("differs between calls", () => {
    expect(createEapIdentity("jane.doe")).not.toBe(createEapIdentity("jane.doe"));
  });
});
