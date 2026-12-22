import { describe, expect, it } from "vitest";
import {
  generateSessionToken,
  hashSessionToken,
  sessionExpiry,
} from "./session-tokens";

describe("generateSessionToken", () => {
  it("returns a long, URL-safe token", () => {
    expect(generateSessionToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("returns a different token every time", () => {
    expect(generateSessionToken()).not.toBe(generateSessionToken());
  });
});

describe("hashSessionToken", () => {
  it("always gives the same hash for the same token", () => {
    expect(hashSessionToken("abc")).toBe(hashSessionToken("abc"));
  });

  it("does not contain the token itself", () => {
    const token = generateSessionToken();
    const hash = hashSessionToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
  });

  it("gives different hashes for different tokens", () => {
    expect(hashSessionToken("abc")).not.toBe(hashSessionToken("abd"));
  });
});

describe("sessionExpiry", () => {
  it("is seven days after the given time", () => {
    const now = new Date("2027-01-10T12:00:00Z");
    expect(sessionExpiry(now).toISOString()).toBe("2027-01-17T12:00:00.000Z");
  });
});
