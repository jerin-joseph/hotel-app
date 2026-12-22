import { describe, expect, it } from "vitest";
import {
  canGuestCancel,
  maskEmail,
  stayPhase,
  stayNights,
  canEditDinner,
  canReview,
  canAdminCancel,
} from "./booking-rules";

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
describe("stayNights", () => {
  it("lists every night from check-in up to, but not including, check-out", () => {
    expect(
      stayNights({ checkIn: "2027-01-10", checkOut: "2027-01-13" }),
    ).toEqual(["2027-01-10", "2027-01-11", "2027-01-12"]);
  });
});

describe("canEditDinner", () => {
  const booking = {
    checkIn: "2027-01-10",
    checkOut: "2027-01-13",
    status: "CONFIRMED" as const,
  };

  it("allows changing a future night of the stay", () => {
    expect(canEditDinner(booking, "2027-01-11", "2027-01-10")).toBe(true);
  });

  it("locks tonight's dinner", () => {
    expect(canEditDinner(booking, "2027-01-10", "2027-01-10")).toBe(false);
  });

  it("does not allow dinner on check-out day", () => {
    expect(canEditDinner(booking, "2027-01-13", "2027-01-01")).toBe(false);
  });

  it("does not allow dates outside the stay", () => {
    expect(canEditDinner(booking, "2027-01-09", "2027-01-01")).toBe(false);
  });

  it("does not allow changes to a cancelled booking", () => {
    expect(
      canEditDinner(
        { ...booking, status: "CANCELLED" },
        "2027-01-11",
        "2027-01-01",
      ),
    ).toBe(false);
  });
});

describe("canReview", () => {
  const booking = {
    checkIn: "2027-01-10",
    checkOut: "2027-01-12",
    status: "CONFIRMED" as const,
  };

  it("is not allowed during the stay", () => {
    expect(canReview(booking, "2027-01-11")).toBe(false);
  });

  it("opens on check-out day", () => {
    expect(canReview(booking, "2027-01-12")).toBe(true);
  });

  it("stays open after check-out", () => {
    expect(canReview(booking, "2027-03-01")).toBe(true);
  });

  it("is not allowed for a cancelled booking", () => {
    expect(canReview({ ...booking, status: "CANCELLED" }, "2027-01-12")).toBe(
      false,
    );
  });
});

describe("canAdminCancel", () => {
  const booking = {
    checkIn: "2027-01-10",
    checkOut: "2027-01-12",
    status: "CONFIRMED" as const,
  };

  it("allows cancelling before the stay", () => {
    expect(canAdminCancel(booking, "2027-01-05")).toBe(true);
  });

  it("allows cancelling during the stay, for example a no-show", () => {
    expect(canAdminCancel(booking, "2027-01-10")).toBe(true);
  });

  it("does not allow cancelling a stay that has ended", () => {
    expect(canAdminCancel(booking, "2027-01-12")).toBe(false);
  });

  it("does not allow cancelling twice", () => {
    expect(
      canAdminCancel({ ...booking, status: "CANCELLED" }, "2027-01-05"),
    ).toBe(false);
  });
});
