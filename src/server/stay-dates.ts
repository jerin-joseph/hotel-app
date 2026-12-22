export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 365;
const HOTEL_TIME_ZONE = "Europe/London";
const DAY_MS = 24 * 60 * 60 * 1000;

export type StayDates = { checkIn: string; checkOut: string };
export type StayCheck =
  | { ok: true; nights: number }
  | { ok: false; error: string };

export function hotelToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: HOTEL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.round(ms / DAY_MS);
}

export function validateStay(
  { checkIn, checkOut }: StayDates,
  today: string,
): StayCheck {
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
    return { ok: false, error: "Please choose valid dates." };
  }
  if (checkIn < today) {
    return { ok: false, error: "Check-in can't be in the past." };
  }
  if (checkOut <= checkIn) {
    return { ok: false, error: "Check-out must be after check-in." };
  }
  const nights = daysBetween(checkIn, checkOut);
  if (nights > MAX_NIGHTS) {
    return { ok: false, error: `Stays can be at most ${MAX_NIGHTS} nights.` };
  }
  if (daysBetween(today, checkIn) > MAX_DAYS_AHEAD) {
    return { ok: false, error: "Bookings open up to a year ahead." };
  }
  return { ok: true, nights };
}

export function toDbDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}
