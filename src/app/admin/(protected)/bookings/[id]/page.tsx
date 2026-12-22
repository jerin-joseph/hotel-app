import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { formatDate } from "@/lib/format";
import { getBookingForAdmin } from "@/server/admin-bookings";
import { cancelBookingAction } from "./actions";
import { CancelBookingButton } from "./cancel-button";

type Params = { id: string };

const phaseLabel = {
  upcoming: "Upcoming",
  "in-stay": "In stay",
  completed: "Completed",
};

export default function AdminBookingPage({
  params,
}: {
  params: Promise<Params>;
}) {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Link href="/admin" className="text-sm text-gray-600">
        ← Overview
      </Link>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading…</p>}>
        <BookingDetail params={params} />
      </Suspense>
    </main>
  );
}

async function BookingDetail({ params }: { params: Promise<Params> }) {
  await requireAdmin();
  const { id } = await params;
  const booking = await getBookingForAdmin(Number(id));
  if (!booking) notFound();

  const cancelled = booking.status === "CANCELLED";

  return (
    <div className="mt-4">
      <h1 className="font-mono text-2xl tracking-wider">{booking.reference}</h1>
      <p
        className={`mt-1 text-sm font-medium ${cancelled ? "text-red-600" : "text-green-700"}`}
      >
        {cancelled ? "Cancelled" : `Confirmed · ${phaseLabel[booking.phase]}`}
      </p>
      {cancelled && booking.cancelledAt && (
        <p className="mt-1 text-sm text-gray-600">
          Cancelled by{" "}
          {booking.cancelledBy === "ADMIN" ? "an admin" : "the guest"} on{" "}
          {formatDate(booking.cancelledAt.slice(0, 10))}
        </p>
      )}

      <dl className="mt-6 grid grid-cols-[8rem_1fr] gap-2 text-sm">
        <dt className="text-gray-500">Room</dt>
        <dd>{booking.roomName}</dd>
        <dt className="text-gray-500">Dates</dt>
        <dd>
          {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} (
          {booking.nights} {booking.nights === 1 ? "night" : "nights"})
        </dd>
        <dt className="text-gray-500">Guests</dt>
        <dd>{booking.guests}</dd>
        <dt className="text-gray-500">Name</dt>
        <dd>{booking.guestName}</dd>
        <dt className="text-gray-500">Email</dt>
        <dd>
          <a href={`mailto:${booking.guestEmail}`} className="underline">
            {booking.guestEmail}
          </a>
        </dd>
        <dt className="text-gray-500">Dinners</dt>
        <dd>
          {booking.dinners.length > 0
            ? booking.dinners.map(formatDate).join(", ")
            : "None"}
        </dd>
        <dt className="text-gray-500">Booked on</dt>
        <dd>{formatDate(booking.createdAt.slice(0, 10))}</dd>
      </dl>

      {booking.review && (
        <section className="mt-6">
          <h2 className="font-medium">Review</h2>
          <p
            className="mt-1"
            aria-label={`${booking.review.rating} out of 5 stars`}
          >
            {"★".repeat(booking.review.rating)}
            {"☆".repeat(5 - booking.review.rating)}
          </p>
          <p className="mt-1 text-sm">{booking.review.comment}</p>
        </section>
      )}

      {booking.canCancel && (
        <CancelBookingButton
          action={cancelBookingAction.bind(null, booking.id)}
        />
      )}
    </div>
  );
}
