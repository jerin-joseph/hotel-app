import { describe, expect, it } from "vitest";
import { canGuestCancel, maskEmail, stayPhase } from "./booking-rules";

const stay = { checkIn: "2027-01-10", checkOut: "2027-01-12" };

describe("stayPhase", () => {
  it("is upcoming before check-in day", () => {
    expect(stayPhase(stay, "2027-01-09")).toBe("upcoming");
  });

  it("is in-stay from check-in day until the last night", () => {
    expect(stayPhase(stay, "2027-01-10")).toBe("in-stay");
    expect(stayPhase(stay, "2027-01-11")).toBe("in-stay");
  });

  it("is completed from check-out day", () => {
    expect(stayPhase(stay, "2027-01-12")).toBe("completed");
  });
});

describe("canGuestCancel", () => {
  const confirmed = { ...stay, status: "CONFIRMED" as const };

  it("allows cancelling a confirmed booking up to the day before check-in", () => {
    expect(canGuestCancel(confirmed, "2027-01-09")).toBe(true);
  });

  it("does not allow cancelling once the stay has started", () => {
    expect(canGuestCancel(confirmed, "2027-01-10")).toBe(false);
  });

  it("does not allow cancelling a booking that is already cancelled", () => {
    expect(canGuestCancel({ ...stay, status: "CANCELLED" }, "2027-01-01")).toBe(
      false,
    );
  });
});

describe("maskEmail", () => {
  it("keeps the first letter and the domain", () => {
    expect(maskEmail("jerin@gmail.com")).toBe("j***@gmail.com");
  });

  it("still hides a one-letter name", () => {
    expect(maskEmail("a@example.com")).toBe("a***@example.com");
  });

  it("hides everything if the value is not an email", () => {
    expect(maskEmail("not-an-email")).toBe("***");
  });
});
