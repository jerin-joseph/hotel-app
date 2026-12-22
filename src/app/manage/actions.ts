"use server";

import {
  cancelBookingAsGuest,
  findBookingForGuest,
  type GuestBookingView,
} from "@/server/bookings";

export type ManageState =
  | { status: "idle" }
  | { status: "error"; error: string; reference: string }
  | {
      status: "found";
      booking: GuestBookingView;
      notice?: string;
      error?: string;
    };

const NOT_FOUND = "We couldn't find a booking with that reference.";

export async function manageBooking(
  _previous: ManageState,
  formData: FormData,
): Promise<ManageState> {
  const reference = String(formData.get("reference") ?? "");

  if (formData.get("intent") === "cancel") {
    const result = await cancelBookingAsGuest(reference);
    if (result.ok) {
      return {
        status: "found",
        booking: result.booking,
        notice: "Your booking has been cancelled.",
      };
    }
    const booking = await findBookingForGuest(reference);
    return booking
      ? { status: "found", booking, error: result.error }
      : { status: "error", error: result.error, reference };
  }

  const booking = await findBookingForGuest(reference);
  if (!booking) return { status: "error", error: NOT_FOUND, reference };
  return { status: "found", booking };
}
