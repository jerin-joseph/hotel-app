import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { formatShortDay, isWeekend } from "@/lib/format";
import {
  OVERVIEW_DAYS,
  getOverview,
  overviewStart,
} from "@/server/admin-bookings";
import { addDays, hotelToday } from "@/server/stay-dates";

type SearchParams = { start?: string };

const gridColumns = {
  gridTemplateColumns: `10rem repeat(${OVERVIEW_DAYS}, minmax(3.5rem, 1fr))`,
};

function dayShade(day: string, today: string): string {
  if (day === today) return "bg-blue-50";
  if (isWeekend(day)) return "bg-gray-50";
  return "bg-white";
}

export default function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="p-8">
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <OverviewGrid searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function OverviewGrid({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const { start: startParam } = await searchParams;
  const today = hotelToday();
  const start = overviewStart(startParam, today);
  const overview = await getOverview(start, today);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <nav className="inline-flex overflow-hidden rounded-lg border bg-white text-sm shadow-sm">
          <Link
            href={`/admin?start=${addDays(start, -7)}`}
            className="px-3 py-1.5 hover:bg-gray-50"
          >
            ← Previous
          </Link>
          <Link
            href="/admin"
            className="border-x px-3 py-1.5 font-medium hover:bg-gray-50"
          >
            Today
          </Link>
          <Link
            href={`/admin?start=${addDays(start, 7)}`}
            className="px-3 py-1.5 hover:bg-gray-50"
          >
            Next →
          </Link>
        </nav>
        <form action="/admin/lookup" className="flex gap-2 text-sm">
          <input
            name="reference"
            placeholder="Booking reference"
            required
            autoComplete="off"
            className="w-44 rounded-lg border bg-white px-3 py-1.5 font-mono uppercase shadow-sm placeholder:font-sans placeholder:normal-case"
          />
          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-3 py-1.5 text-white shadow-sm hover:bg-gray-700"
          >
            Find
          </button>
        </form>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <div className="min-w-max">
          <div className="grid border-b" style={gridColumns}>
            <div className="sticky left-0 z-20 bg-white" />
            {overview.days.map((day) => (
              <div
                key={day}
                className={`border-l px-2 py-3 text-center text-xs ${dayShade(day, today)} ${
                  day === today
                    ? "font-semibold text-blue-700"
                    : "text-gray-500"
                }`}
              >
                {formatShortDay(day)}
              </div>
            ))}
          </div>

          {overview.rows.map((row) => (
            <div
              key={row.roomId}
              className="grid border-b last:border-b-0"
              style={gridColumns}
            >
              <div
                className="sticky left-0 z-20 flex items-center bg-white px-4 text-sm font-medium text-gray-900"
                style={{ gridRow: 1, gridColumn: 1 }}
              >
                {row.roomName}
              </div>

              {overview.days.map((day, index) => (
                <div
                  key={day}
                  className={`h-16 border-l ${dayShade(day, today)}`}
                  style={{ gridRow: 1, gridColumn: index + 2 }}
                />
              ))}

              {row.bars.map((bar) => (
                <Link
                  key={bar.id}
                  href={`/admin/bookings/${bar.id}`}
                  title={`${bar.guestName} · ${bar.reference}`}
                  style={{
                    gridRow: 1,
                    gridColumn: `${bar.column + 1} / span ${bar.span}`,
                  }}
                  className={`z-10 my-2 flex items-center gap-1 truncate border border-blue-200 border-l-4 border-l-blue-600 bg-blue-100 px-2 text-xs font-medium text-blue-900 transition hover:bg-blue-200
              ${bar.startsBefore ? "ml-0 rounded-l-none border-l-blue-300" : "ml-1 rounded-l-md"}
              ${bar.endsAfter ? "mr-0 rounded-r-none" : "mr-1 rounded-r-md"}`}
                >
                  <span className="truncate">{bar.guestName}</span>
                  <span className="text-blue-700">· {bar.guests}</span>
                  {bar.hasDinner && <span aria-label="has dinner">🍽</span>}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
