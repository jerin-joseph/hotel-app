import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import {
  canEditDinner,
  canGuestCancel,
  canReview,
  maskEmail,
  stayNights,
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
  dinnerNights: { date: string; dinner: boolean; editable: boolean }[];
  canReview: boolean;
  review: { rating: number; comment: string } | null;
};

const bookingDetails = { room: true, dinners: true, review: true } as const;
type BookingWithDetails = Prisma.BookingGetPayload<{
  include: typeof bookingDetails;
}>;

function toGuestView(
  booking: BookingWithDetails,
  today: string,
): GuestBookingView {
  const checkIn = fromDbDate(booking.checkIn);
  const checkOut = fromDbDate(booking.checkOut);
  const dinnerDates = new Set(
    booking.dinners.map((dinner) => fromDbDate(dinner.date)),
  );
  const stay = { checkIn, checkOut, status: booking.status };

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
    canCancel: canGuestCancel(stay, today),
    dinnerNights: stayNights(stay).map((date) => ({
      date,
      dinner: dinnerDates.has(date),
      editable: canEditDinner(stay, date, today),
    })),
    canReview: canReview(stay, today) && booking.review === null,
    review: booking.review
      ? { rating: booking.review.rating, comment: booking.review.comment }
      : null,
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
    include: bookingDetails,
  });
  return booking ? toGuestView(booking, today) : null;
}

export type GuestBookingResult =
  | { ok: true; booking: GuestBookingView }
  | { ok: false; error: string };

const NOT_FOUND = "We couldn't find a booking with that reference.";

export async function cancelBookingAsGuest(
  rawReference: string,
  today: string = hotelToday(),
): Promise<GuestBookingResult> {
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

export async function updateDinnersAsGuest(
  rawReference: string,
  selectedDates: string[],
  today: string = hotelToday(),
): Promise<GuestBookingResult> {
  const reference = normalizeReference(rawReference);
  if (!reference) return { ok: false, error: NOT_FOUND };

  const booking = await prisma.booking.findUnique({
    where: { reference },
    include: bookingDetails,
  });
  if (!booking) return { ok: false, error: NOT_FOUND };

  const editableNights = toGuestView(booking, today)
    .dinnerNights.filter((night) => night.editable)
    .map((night) => night.date);

  if (editableNights.length === 0) {
    return {
      ok: false,
      error: "Dinner choices can no longer be changed for this booking.",
    };
  }

  const wanted = editableNights.filter((date) => selectedDates.includes(date));

  await prisma.$transaction([
    prisma.bookingDinner.deleteMany({
      where: {
        bookingId: booking.id,
        date: { in: editableNights.map(toDbDate) },
      },
    }),
    prisma.bookingDinner.createMany({
      data: wanted.map((date) => ({
        bookingId: booking.id,
        date: toDbDate(date),
      })),
    }),
  ]);

  const updated = await findBookingForGuest(reference, today);
  return updated
    ? { ok: true, booking: updated }
    : { ok: false, error: NOT_FOUND };
}

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Please choose a rating.").max(5),
  comment: z
    .string()
    .trim()
    .min(1, "Please write a short comment.")
    .max(1000, "Please keep your comment under 1000 characters."),
});

export async function addReviewAsGuest(
  rawReference: string,
  input: unknown,
  today: string = hotelToday(),
): Promise<GuestBookingResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0].message };

  const booking = await findBookingForGuest(rawReference, today);
  if (!booking) return { ok: false, error: NOT_FOUND };

  if (booking.review)
    return { ok: false, error: "You've already reviewed this stay." };
  if (booking.status === "CANCELLED") {
    return { ok: false, error: "Cancelled bookings can't be reviewed." };
  }
  if (!booking.canReview) {
    return {
      ok: false,
      error: `You can leave a review from ${booking.checkOut}, when your stay ends.`,
    };
  }

  try {
    await prisma.review.create({
      data: {
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        booking: { connect: { reference: booking.reference } },
      },
    });
  } catch (error) {
    if (isDuplicateReference(error)) {
      return { ok: false, error: "You've already reviewed this stay." };
    }
    throw error;
  }

  const updated = await findBookingForGuest(booking.reference, today);
  return updated
    ? { ok: true, booking: updated }
    : { ok: false, error: NOT_FOUND };
}
