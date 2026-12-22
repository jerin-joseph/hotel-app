import { describe, expect, it } from "vitest";
import { placeBooking } from "./overview-layout";

// Window: 14 nights from 10 Jan (10th to 23rd)
const windowStart = "2027-01-10";
const days = 14;

describe("placeBooking", () => {
  it("places a booking inside the window", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-12", checkOut: "2027-01-15" },
        windowStart,
        days,
      ),
    ).toEqual({ column: 3, span: 3, startsBefore: false, endsAfter: false });
  });

  it("clips a booking that started before the window", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-08", checkOut: "2027-01-12" },
        windowStart,
        days,
      ),
    ).toEqual({ column: 1, span: 2, startsBefore: true, endsAfter: false });
  });

  it("clips a booking that ends after the window", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-22", checkOut: "2027-01-27" },
        windowStart,
        days,
      ),
    ).toEqual({ column: 13, span: 2, startsBefore: false, endsAfter: true });
  });

  it("fills the whole window for a long stay", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-01", checkOut: "2027-02-01" },
        windowStart,
        days,
      ),
    ).toEqual({ column: 1, span: 14, startsBefore: true, endsAfter: true });
  });

  it("ignores a booking that checks out on the window's first day", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-05", checkOut: "2027-01-10" },
        windowStart,
        days,
      ),
    ).toBeNull();
  });

  it("ignores a booking that starts after the window", () => {
    expect(
      placeBooking(
        { checkIn: "2027-01-24", checkOut: "2027-01-26" },
        windowStart,
        days,
      ),
    ).toBeNull();
  });
});
