import { prisma } from "@/lib/db";
import {
  canAdminCancel,
  stayNights,
  stayPhase,
  type StayPhase,
} from "./booking-rules";
import { placeBooking, type Placement } from "./overview-layout";
import { normalizeReference } from "./reference";
import {
  addDays,
  daysBetween,
  fromDbDate,
  hotelToday,
  isValidDate,
  toDbDate,
} from "./stay-dates";
import { groupDinners, type DinnerDay } from "./dinner-schedule";

export const OVERVIEW_DAYS = 14;

// ---------- Overview grid ----------

export type OverviewBar = Placement & {
  id: number;
  reference: string;
  guestName: string;
  guests: number;
  hasDinner: boolean;
};

export type Overview = {
  start: string;
  today: string;
  days: string[];
  rows: { roomId: number; roomName: string; bars: OverviewBar[] }[];
};

export function overviewStart(
  param: string | undefined,
  today: string = hotelToday(),
): string {
  return param && isValidDate(param) ? param : today;
}

export async function getOverview(
  start: string,
  today: string = hotelToday(),
): Promise<Overview> {
  const end = addDays(start, OVERVIEW_DAYS);

  const rooms = await prisma.room.findMany({
    orderBy: { id: "asc" },
    include: {
      bookings: {
        where: {
          status: "CONFIRMED",
          checkIn: { lt: toDbDate(end) },
          checkOut: { gt: toDbDate(start) },
        },
        include: { _count: { select: { dinners: true } } },
        orderBy: { checkIn: "asc" },
      },
    },
  });

  return {
    start,
    today,
    days: stayNights({ checkIn: start, checkOut: end }),
    rows: rooms.map((room) => ({
      roomId: room.id,
      roomName: room.name,
      bars: room.bookings.flatMap((booking) => {
        const placement = placeBooking(
          {
            checkIn: fromDbDate(booking.checkIn),
            checkOut: fromDbDate(booking.checkOut),
          },
          start,
          OVERVIEW_DAYS,
        );
        if (!placement) return [];
        return [
          {
            ...placement,
            id: booking.id,
            reference: booking.reference,
            guestName: booking.guestName,
            guests: booking.guests,
            hasDinner: booking._count.dinners > 0,
          },
        ];
      }),
    })),
  };
}

// ---------- Booking detail ----------

export type AdminBookingView = {
  id: number;
  reference: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  guestName: string;
  guestEmail: string;
  status: "CONFIRMED" | "CANCELLED";
  cancelledAt: string | null;
  cancelledBy: "GUEST" | "ADMIN" | null;
  createdAt: string;
  phase: StayPhase;
  canCancel: boolean;
  dinners: string[];
  review: { rating: number; comment: string } | null;
};

export async function getBookingForAdmin(
  id: number,
  today: string = hotelToday(),
): Promise<AdminBookingView | null> {
  if (!Number.isInteger(id)) return null;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      room: true,
      dinners: { orderBy: { date: "asc" } },
      review: true,
    },
  });
  if (!booking) return null;

  const checkIn = fromDbDate(booking.checkIn);
  const checkOut = fromDbDate(booking.checkOut);
  const stay = { checkIn, checkOut, status: booking.status };

  return {
    id: booking.id,
    reference: booking.reference,
    roomName: booking.room.name,
    checkIn,
    checkOut,
    nights: daysBetween(checkIn, checkOut),
    guests: booking.guests,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    status: booking.status,
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    cancelledBy: booking.cancelledBy,
    createdAt: booking.createdAt.toISOString(),
    phase: stayPhase(stay, today),
    canCancel: canAdminCancel(stay, today),
    dinners: booking.dinners.map((dinner) => fromDbDate(dinner.date)),
    review: booking.review
      ? { rating: booking.review.rating, comment: booking.review.comment }
      : null,
  };
}

export async function findBookingIdByReference(
  rawReference: string,
): Promise<number | null> {
  const reference = normalizeReference(rawReference);
  if (!reference) return null;
  const booking = await prisma.booking.findUnique({
    where: { reference },
    select: { id: true },
  });
  return booking?.id ?? null;
}

// ---------- Admin cancel ----------

export async function cancelBookingAsAdmin(
  id: number,
  today: string = hotelToday(),
): Promise<{ ok: true } | { ok: false; error: string }> {
  const booking = await getBookingForAdmin(id, today);
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.status === "CANCELLED") return { ok: true };
  if (!booking.canCancel) {
    return {
      ok: false,
      error: "This stay has already ended, so it can't be cancelled.",
    };
  }

  await prisma.booking.updateMany({
    where: { id, status: "CONFIRMED", checkOut: { gt: toDbDate(today) } },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelledBy: "ADMIN",
    },
  });
  return { ok: true };
}

// ---------- Dinner schedule ----------

export async function getDinnerSchedule(
  today: string = hotelToday(),
): Promise<DinnerDay[]> {
  const dates = [today, addDays(today, 1)];

  const rows = await prisma.bookingDinner.findMany({
    where: {
      date: { in: dates.map(toDbDate) },
      booking: { status: "CONFIRMED" },
    },
    include: { booking: { include: { room: true } } },
    orderBy: { booking: { roomId: "asc" } },
  });

  const dinners = rows.map((row) => ({
    date: fromDbDate(row.date),
    bookingId: row.bookingId,
    roomName: row.booking.room.name,
    guestName: row.booking.guestName,
    guests: row.booking.guests,
  }));

  return groupDinners(dates, dinners, today);
}
