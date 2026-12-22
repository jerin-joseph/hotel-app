"use client";

import { useActionState } from "react";
import { submitBooking, type BookingFormState } from "./actions";

const initialState: BookingFormState = { status: "idle" };

type Props = {
  roomId: number;
  checkIn: string;
  checkOut: string;
  capacity: number;
};

export function BookingForm({ roomId, checkIn, checkOut, capacity }: Props) {
  const [state, formAction, pending] = useActionState(
    submitBooking,
    initialState,
  );

  if (state.status === "success") {
    return (
      <div className="mt-6 rounded-lg border p-6">
        <h2 className="text-xl font-semibold">Booking confirmed</h2>
        <p className="mt-4">Your booking reference is</p>
        <p className="mt-1 font-mono text-2xl tracking-wider">
          {state.reference}
        </p>
        <p className="mt-4 text-sm text-gray-600">
          Keep it safe. You&apos;ll need it to manage your booking or leave a
          review.
          <a href="/manage" className="mt-4 inline-block text-sm underline">
            Manage your booking
          </a>
        </p>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : undefined;
  const guestOptions = Array.from({ length: capacity }, (_, i) => i + 1);

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <input type="hidden" name="roomId" value={roomId} />
      <input type="hidden" name="checkIn" value={checkIn} />
      <input type="hidden" name="checkOut" value={checkOut} />

      <label className="flex flex-col text-sm">
        Guests
        <select
          name="guests"
          defaultValue={values?.guests ?? String(capacity)}
          className="mt-1 rounded border p-2"
        >
          {guestOptions.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col text-sm">
        Name
        <input
          name="guestName"
          defaultValue={values?.guestName}
          required
          maxLength={100}
          className="mt-1 rounded border p-2"
        />
      </label>

      <label className="flex flex-col text-sm">
        Email
        <input
          type="email"
          name="guestEmail"
          defaultValue={values?.guestEmail}
          required
          maxLength={254}
          className="mt-1 rounded border p-2"
        />
      </label>

      {state.status === "error" && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Booking…" : "Confirm booking"}
      </button>
    </form>
  );
}
