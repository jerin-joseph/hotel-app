import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import {
  canGuestCancel,
  maskEmail,
  stayPhase,
  type StayPhase,
} from "./booking-rules";
import { generateReference, normalizeReference } from "./reference";
import {
  daysBetween,
  fromDbDate,
  hotelToday,
  toDbDate,
  validateStay,
} from "./stay-dates";

export const createBookingSchema = z.object({
  roomId: z.coerce.number().int().positive(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.coerce.number().int().min(1).max(2),
  guestName: z.string().trim().min(1, "Please enter your name.").max(100),
  guestEmail: z.email("Please enter a valid email address.").max(254),
});

export type CreateBookingResult =
  | { ok: true; reference: string }
  | { ok: false; error: string };

const MAX_REFERENCE_ATTEMPTS = 3;

export async function createBooking(
  input: unknown,
  today: string = hotelToday(),
): Promise<CreateBookingResult> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }
  const data = parsed.data;

  const stay = validateStay(data, today);
  if (!stay.ok) return stay;

  const room = await prisma.room.findUnique({ where: { id: data.roomId } });
  if (!room) return { ok: false, error: "That room doesn't exist." };
  if (data.guests > room.capacity) {
    return {
      ok: false,
      error: `${room.name} sleeps up to ${room.capacity} guests.`,
    };
  }

  for (let attempt = 1; attempt <= MAX_REFERENCE_ATTEMPTS; attempt++) {
    const reference = generateReference();
    try {
      await prisma.booking.create({
        data: {
          reference,
          roomId: room.id,
          checkIn: toDbDate(data.checkIn),
          checkOut: toDbDate(data.checkOut),
          guests: data.guests,
          guestName: data.guestName,
          guestEmail: data.guestEmail,
        },
      });
      return { ok: true, reference };
    } catch (error) {
      if (isOverlapError(error)) {
        return {
          ok: false,
          error:
            "Sorry, that room has just been booked for those dates. Please choose another.",
        };
      }
      if (isDuplicateReference(error)) continue;
      throw error;
    }
  }
  throw new Error("Could not generate a unique booking reference");
}

function isOverlapError(error: unknown): boolean {
  return (
    error instanceof Error && error.message.includes("bookings_no_overlap")
  );
}

function isDuplicateReference(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export type GuestBookingView = {
  reference: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  guestName: string;
  maskedEmail: string;
  status: "CONFIRMED" | "CANCELLED";
  phase: StayPhase;
  canCancel: boolean;
};

type BookingWithRoom = Prisma.BookingGetPayload<{ include: { room: true } }>;

function toGuestView(
  booking: BookingWithRoom,
  today: string,
): GuestBookingView {
  const checkIn = fromDbDate(booking.checkIn);
  const checkOut = fromDbDate(booking.checkOut);
  return {
    reference: booking.reference,
    roomName: booking.room.name,
    checkIn,
    checkOut,
    nights: daysBetween(checkIn, checkOut),
    guests: booking.guests,
    guestName: booking.guestName,
    maskedEmail: maskEmail(booking.guestEmail),
    status: booking.status,
    phase: stayPhase({ checkIn, checkOut }, today),
    canCancel: canGuestCancel(
      { checkIn, checkOut, status: booking.status },
      today,
    ),
  };
}

export async function findBookingForGuest(
  rawReference: string,
  today: string = hotelToday(),
): Promise<GuestBookingView | null> {
  const reference = normalizeReference(rawReference);
  if (!reference) return null;

  const booking = await prisma.booking.findUnique({
    where: { reference },
    include: { room: true },
  });
  return booking ? toGuestView(booking, today) : null;
}

export type CancelResult =
  | { ok: true; booking: GuestBookingView }
  | { ok: false; error: string };

const NOT_FOUND = "We couldn't find a booking with that reference.";

export async function cancelBookingAsGuest(
  rawReference: string,
  today: string = hotelToday(),
): Promise<CancelResult> {
  const booking = await findBookingForGuest(rawReference, today);
  if (!booking) return { ok: false, error: NOT_FOUND };

  if (booking.status === "CANCELLED") return { ok: true, booking };

  if (!booking.canCancel) {
    return {
      ok: false,
      error:
        "This booking can no longer be cancelled online. Please contact the hotel.",
    };
  }

  await prisma.booking.updateMany({
    where: {
      reference: booking.reference,
      status: "CONFIRMED",
      checkIn: { gt: toDbDate(today) },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelledBy: "GUEST",
    },
  });

  const updated = await findBookingForGuest(booking.reference, today);
  return updated
    ? { ok: true, booking: updated }
    : { ok: false, error: NOT_FOUND };
}
