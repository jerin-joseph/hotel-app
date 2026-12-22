import { describe, expect, it } from "vitest";
import {
  REFERENCE_ALPHABET,
  generateReference,
  normalizeReference,
} from "./reference";

const allowed = `[${REFERENCE_ALPHABET}]`;
const referenceFormat = new RegExp(`^${allowed}{4}-${allowed}{4}$`);

describe("generateReference", () => {
  it("returns two groups of four allowed characters", () => {
    expect(generateReference()).toMatch(referenceFormat);
  });

  it("never uses characters that look alike", () => {
    for (let i = 0; i < 1000; i++) {
      expect(generateReference()).not.toMatch(/[01OIL]/);
    }
  });

  it("builds the code from the random source it is given", () => {
    const alwaysFirst = () => 0;
    expect(generateReference(alwaysFirst)).toBe("2222-2222");
  });
});

describe("normalizeReference", () => {
  it("accepts lowercase, spaces and a missing dash", () => {
    expect(normalizeReference("k7qd92xm")).toBe("K7QD-92XM");
    expect(normalizeReference("  k7qd - 92xm ")).toBe("K7QD-92XM");
  });

  it("rejects input of the wrong length", () => {
    expect(normalizeReference("K7QD-92X")).toBeNull();
    expect(normalizeReference("")).toBeNull();
  });

  it("rejects characters that are not in the alphabet", () => {
    expect(normalizeReference("K7QD-92X0")).toBeNull();
  });
});
