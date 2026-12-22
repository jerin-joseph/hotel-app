"use client";

import { useActionState } from "react";
import { manageBooking, type ManageState } from "./actions";

const initialState: ManageState = { status: "idle" };

export function ManageBooking() {
  const [state, formAction, pending] = useActionState(
    manageBooking,
    initialState,
  );

  if (state.status === "found") {
    const { booking } = state;
    return (
      <div className="mt-6 rounded-lg border p-6">
        {state.notice && (
          <p role="status" className="mb-4 text-green-700">
            {state.notice}
          </p>
        )}
        {state.error && (
          <p role="alert" className="mb-4 text-red-600">
            {state.error}
          </p>
        )}

        <p className="font-mono text-lg tracking-wider">{booking.reference}</p>
        <p className="mt-1 text-sm font-medium">
          {booking.status === "CANCELLED" ? "Cancelled" : "Confirmed"}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-gray-500">Room</dt>
          <dd>{booking.roomName}</dd>
          <dt className="text-gray-500">Dates</dt>
          <dd>
            {booking.checkIn} → {booking.checkOut} ({booking.nights}{" "}
            {booking.nights === 1 ? "night" : "nights"})
          </dd>
          <dt className="text-gray-500">Guests</dt>
          <dd>{booking.guests}</dd>
          <dt className="text-gray-500">Name</dt>
          <dd>{booking.guestName}</dd>
          <dt className="text-gray-500">Email</dt>
          <dd>{booking.maskedEmail}</dd>
        </dl>

        {booking.status === "CONFIRMED" && (
          <form action={formAction} className="mt-6">
            <h2 className="font-medium">Dinner at the hotel</h2>
            <p className="mt-1 text-sm text-gray-600">
              Tick the nights you&apos;d like dinner for {booking.guests}{" "}
              {booking.guests === 1 ? "guest" : "guests"}. Tonight&apos;s dinner
              can&apos;t be changed.
            </p>
            <input type="hidden" name="reference" value={booking.reference} />
            <ul className="mt-3 space-y-2">
              {booking.dinnerNights.map((night) => (
                <li key={night.date}>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="dinner"
                      value={night.date}
                      defaultChecked={night.dinner}
                      disabled={!night.editable}
                    />
                    {night.date}
                    {!night.editable && (
                      <span className="text-gray-500">
                        (can&apos;t be changed)
                      </span>
                    )}
                  </label>
                </li>
              ))}
            </ul>
            {booking.dinnerNights.some((night) => night.editable) && (
              <button
                type="submit"
                name="intent"
                value="dinners"
                disabled={pending}
                className="mt-4 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
              >
                {pending ? "Saving…" : "Save dinner choices"}
              </button>
            )}
          </form>
        )}

        {booking.review && (
          <section className="mt-6">
            <h2 className="font-medium">Your review</h2>
            <p
              className="mt-1 text-lg"
              aria-label={`${booking.review.rating} out of 5 stars`}
            >
              {"★".repeat(booking.review.rating)}
              {"☆".repeat(5 - booking.review.rating)}
            </p>
            <p className="mt-1 text-sm">{booking.review.comment}</p>
          </section>
        )}

        {booking.canReview && (
          <form action={formAction} className="mt-6 flex flex-col gap-3">
            <h2 className="font-medium">How was your stay?</h2>
            <input type="hidden" name="reference" value={booking.reference} />

            <fieldset>
              <legend className="text-sm">Rating</legend>
              <div className="mt-1 flex gap-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      required
                      defaultChecked={state.reviewDraft?.rating === String(n)}
                    />
                    {n} ★
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="flex flex-col text-sm">
              Comment
              <textarea
                name="comment"
                required
                maxLength={1000}
                rows={4}
                defaultValue={state.reviewDraft?.comment}
                className="mt-1 rounded border p-2"
              />
            </label>

            <button
              type="submit"
              name="intent"
              value="review"
              disabled={pending}
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              {pending ? "Sending…" : "Submit review"}
            </button>
          </form>
        )}

        {booking.canCancel && (
          <form
            action={formAction}
            onSubmit={(event) => {
              if (!confirm("Cancel this booking? This can't be undone."))
                event.preventDefault();
            }}
            className="mt-6"
          >
            <input type="hidden" name="reference" value={booking.reference} />
            <button
              type="submit"
              name="intent"
              value="cancel"
              disabled={pending}
              className="rounded border border-red-600 px-4 py-2 text-red-600 disabled:opacity-50"
            >
              {pending ? "Cancelling…" : "Cancel booking"}
            </button>
          </form>
        )}

        <a href="/manage" className="mt-6 block text-sm text-gray-600">
          Look up another booking
        </a>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <label className="flex flex-col text-sm">
        Booking reference
        <input
          name="reference"
          defaultValue={state.status === "error" ? state.reference : ""}
          required
          autoComplete="off"
          placeholder="e.g. K7QD-92XM"
          className="mt-1 rounded border p-2 font-mono uppercase"
        />
      </label>
      {state.status === "error" && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        name="intent"
        value="lookup"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Looking up…" : "Find booking"}
      </button>
    </form>
  );
}
