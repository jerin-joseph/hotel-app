import { describe, expect, it } from "vitest";
import { groupDinners } from "./dinner-schedule";

const today = "2027-01-10";
const tomorrow = "2027-01-11";

const dinners = [
  {
    date: today,
    bookingId: 1,
    roomName: "Beach View",
    guestName: "Asha",
    guests: 2,
  },
  {
    date: today,
    bookingId: 2,
    roomName: "City View",
    guestName: "Ben",
    guests: 1,
  },
  {
    date: tomorrow,
    bookingId: 1,
    roomName: "Beach View",
    guestName: "Asha",
    guests: 2,
  },
];

describe("groupDinners", () => {
  it("adds up guests per night, not bookings", () => {
    const [tonight, tomorrowNight] = groupDinners(
      [today, tomorrow],
      dinners,
      today,
    );
    expect(tonight.total).toBe(3);
    expect(tomorrowNight.total).toBe(2);
  });

  it("lists who is eating each night", () => {
    const [tonight] = groupDinners([today, tomorrow], dinners, today);
    expect(tonight.entries.map((entry) => entry.guestName)).toEqual([
      "Asha",
      "Ben",
    ]);
  });

  it("marks today as final and tomorrow as still open", () => {
    const [tonight, tomorrowNight] = groupDinners(
      [today, tomorrow],
      dinners,
      today,
    );
    expect(tonight.final).toBe(true);
    expect(tomorrowNight.final).toBe(false);
  });

  it("shows a night with no dinners as zero", () => {
    const [tonight] = groupDinners([today], [], today);
    expect(tonight).toEqual({
      date: today,
      total: 0,
      final: true,
      entries: [],
    });
  });
});
