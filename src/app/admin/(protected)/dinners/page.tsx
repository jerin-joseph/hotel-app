import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { formatDate } from "@/lib/format";
import { getDinnerSchedule } from "@/server/admin-bookings";

export default function DinnersPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Dinners</h1>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading…</p>}>
        <DinnerCards />
      </Suspense>
    </main>
  );
}

async function DinnerCards() {
  await requireAdmin();
  const schedule = await getDinnerSchedule();

  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2">
      {schedule.map((day, index) => (
        <section key={day.date} className="rounded-lg border p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-medium">
              {index === 0 ? "Today" : "Tomorrow"} · {formatDate(day.date)}
            </h2>
            <span
              className={`text-xs ${day.final ? "text-green-700" : "text-amber-700"}`}
            >
              {day.final ? "Final" : "May still change"}
            </span>
          </div>
          <p className="mt-4 text-5xl font-semibold">{day.total}</p>
          <p className="text-sm text-gray-600">
            {day.total === 1 ? "dinner" : "dinners"}
          </p>

          {day.entries.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">No dinners booked.</p>
          ) : (
            <ul className="mt-4 space-y-1 text-sm">
              {day.entries.map((entry) => (
                <li key={entry.bookingId} className="flex justify-between">
                  <Link
                    href={`/admin/bookings/${entry.bookingId}`}
                    className="underline"
                  >
                    {entry.roomName} · {entry.guestName}
                  </Link>
                  <span>{entry.guests}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
