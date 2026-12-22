import { addDays, daysBetween } from "./stay-dates";

type Stay = { checkIn: string; checkOut: string };

export type Placement = {
  column: number;
  span: number;
  startsBefore: boolean;
  endsAfter: boolean;
};

export function placeBooking(
  stay: Stay,
  windowStart: string,
  days: number,
): Placement | null {
  const windowEnd = addDays(windowStart, days);
  if (stay.checkOut <= windowStart || stay.checkIn >= windowEnd) return null;

  const from = stay.checkIn > windowStart ? stay.checkIn : windowStart;
  const to = stay.checkOut < windowEnd ? stay.checkOut : windowEnd;

  return {
    column: daysBetween(windowStart, from) + 1,
    span: daysBetween(from, to),
    startsBefore: stay.checkIn < windowStart,
    endsAfter: stay.checkOut > windowEnd,
  };
}
