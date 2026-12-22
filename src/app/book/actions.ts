"use server";

import { createBooking } from "@/server/bookings";

type FormValues = { guests: string; guestName: string; guestEmail: string };

export type BookingFormState =
  | { status: "idle" }
  | { status: "error"; error: string; values: FormValues }
  | { status: "success"; reference: string };

export async function submitBooking(
  _previous: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const input = Object.fromEntries(formData);
  const result = await createBooking(input);

  if (result.ok) return { status: "success", reference: result.reference };

  return {
    status: "error",
    error: result.error,
    values: {
      guests: String(input.guests ?? ""),
      guestName: String(input.guestName ?? ""),
      guestEmail: String(input.guestEmail ?? ""),
    },
  };
}
