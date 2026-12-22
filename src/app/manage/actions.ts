"use server";

import {
  addReviewAsGuest,
  cancelBookingAsGuest,
  findBookingForGuest,
  GuestBookingResult,
  updateDinnersAsGuest,
  type GuestBookingView,
} from "@/server/bookings";

type ReviewDraft = { rating: string; comment: string };

export type ManageState =
  | { status: "idle" }
  | { status: "error"; error: string; reference: string }
  | {
      status: "found";
      booking: GuestBookingView;
      notice?: string;
      error?: string;
      reviewDraft?: ReviewDraft;
    };

const NOT_FOUND = "We couldn't find a booking with that reference.";

export async function manageBooking(
  _previous: ManageState,
  formData: FormData,
): Promise<ManageState> {
  const reference = String(formData.get("reference") ?? "");
  const intent = formData.get("intent");

  if (intent === "cancel") {
    return toState(
      reference,
      await cancelBookingAsGuest(reference),
      "Your booking has been cancelled.",
    );
  }

  if (intent === "dinners") {
    const dates = formData.getAll("dinner").map(String);
    return toState(
      reference,
      await updateDinnersAsGuest(reference, dates),
      "Your dinner choices have been saved.",
    );
  }

  if (intent === "review") {
    const draft: ReviewDraft = {
      rating: String(formData.get("rating") ?? ""),
      comment: String(formData.get("comment") ?? ""),
    };
    return toState(
      reference,
      await addReviewAsGuest(reference, draft),
      "Thanks for your review!",
      draft,
    );
  }

  const booking = await findBookingForGuest(reference);
  if (!booking) return { status: "error", error: NOT_FOUND, reference };
  return { status: "found", booking };
}

async function toState(
  reference: string,
  result: GuestBookingResult,
  notice: string,
  reviewDraft?: ReviewDraft,
): Promise<ManageState> {
  if (result.ok) return { status: "found", booking: result.booking, notice };
  const booking = await findBookingForGuest(reference);
  return booking
    ? { status: "found", booking, error: result.error, reviewDraft }
    : { status: "error", error: result.error, reference };
}
