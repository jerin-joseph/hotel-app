import { describe, expect, it } from "vitest";
import { hotelToday, validateStay, addDays } from "./stay-dates";

const today = "2026-12-22";

describe("validateStay", () => {
  it("accepts a normal stay and counts the nights", () => {
    expect(
      validateStay({ checkIn: "2026-12-24", checkOut: "2026-12-26" }, today),
    ).toEqual({ ok: true, nights: 2 });
  });

  it("accepts a check-in today", () => {
    expect(
      validateStay({ checkIn: today, checkOut: "2026-12-23" }, today).ok,
    ).toBe(true);
  });

  it("rejects a check-in in the past", () => {
    expect(
      validateStay({ checkIn: "2026-12-21", checkOut: "2026-12-23" }, today).ok,
    ).toBe(false);
  });

  it("rejects check-out on or before check-in", () => {
    expect(
      validateStay({ checkIn: "2026-12-24", checkOut: "2026-12-24" }, today).ok,
    ).toBe(false);
    expect(
      validateStay({ checkIn: "2026-12-24", checkOut: "2026-12-23" }, today).ok,
    ).toBe(false);
  });

  it("rejects stays longer than 30 nights", () => {
    expect(
      validateStay({ checkIn: "2027-01-01", checkOut: "2027-01-31" }, today).ok,
    ).toBe(true);
    expect(
      validateStay({ checkIn: "2027-01-01", checkOut: "2027-02-01" }, today).ok,
    ).toBe(false);
  });

  it("rejects check-ins more than a year ahead", () => {
    expect(
      validateStay({ checkIn: "2027-12-23", checkOut: "2027-12-24" }, today).ok,
    ).toBe(false);
  });

  it("rejects dates that don't exist", () => {
    expect(
      validateStay({ checkIn: "2027-02-30", checkOut: "2027-03-02" }, today).ok,
    ).toBe(false);
  });
});

describe("hotelToday", () => {
  it("uses London time, not UTC", () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in London (summer time)
    expect(hotelToday(new Date("2026-06-30T23:30:00Z"))).toBe("2026-07-01");
  });
});

describe("addDays", () => {
  it("moves forward across a month and year end", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("handles leap years", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
});
