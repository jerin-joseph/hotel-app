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
  if (day === today) return "bg-yellow-50";
  if (isWeekend(day)) return "bg-gray-50";
  return "";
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
        <nav className="flex gap-2 text-sm">
          <Link
            href={`/admin?start=${addDays(start, -7)}`}
            className="rounded border px-3 py-1"
          >
            ← Previous week
          </Link>
          <Link href="/admin" className="rounded border px-3 py-1">
            Today
          </Link>
          <Link
            href={`/admin?start=${addDays(start, 7)}`}
            className="rounded border px-3 py-1"
          >
            Next week →
          </Link>
        </nav>
        <form action="/admin/lookup" className="flex gap-2 text-sm">
          <input
            name="reference"
            placeholder="Booking reference"
            required
            autoComplete="off"
            className="rounded border p-1 font-mono uppercase"
          />
          <button
            type="submit"
            className="rounded bg-black px-3 py-1 text-white"
          >
            Find
          </button>
        </form>
      </div>

      <div className="mt-6 overflow-x-auto">
        <div className="min-w-max">
          <div className="grid" style={gridColumns}>
            <div />
            {overview.days.map((day) => (
              <div
                key={day}
                className={`border-b p-2 text-center text-xs ${dayShade(day, today)} ${day === today ? "font-semibold" : ""}`}
              >
                {formatShortDay(day)}
              </div>
            ))}
          </div>

          {overview.rows.map((row) => (
            <div key={row.roomId} className="grid border-b" style={gridColumns}>
              <div
                className="sticky left-0 z-20 bg-white p-3 text-sm font-medium"
                style={{ gridRow: 1, gridColumn: 1 }}
              >
                {row.roomName}
              </div>

              {overview.days.map((day, index) => (
                <div
                  key={day}
                  className={`h-14 border-l ${dayShade(day, today)}`}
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
                  className={`z-10 m-1 flex items-center truncate bg-blue-600 px-2 text-xs text-white hover:bg-blue-700
                    ${bar.startsBefore ? "rounded-l-none" : "rounded-l-md"}
                    ${bar.endsAfter ? "rounded-r-none" : "rounded-r-md"}`}
                >
                  {bar.guestName} · {bar.guests}
                  {bar.hasDinner && " 🍽"}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
