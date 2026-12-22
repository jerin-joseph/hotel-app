import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { formatDate } from "@/lib/format";
import { listReviews } from "@/server/admin-bookings";
import { parseReviewFilters } from "@/server/review-filters";
import { hotelToday } from "@/server/stay-dates";

type SearchParams = {
  range?: string;
  from?: string;
  to?: string;
  sort?: string;
};

export default function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Reviews</h1>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading…</p>}>
        <ReviewList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ReviewList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const filters = parseReviewFilters(await searchParams, hotelToday());
  const { reviews, count, average } = await listReviews(filters);

  return (
    <>
      <form className="mt-6 flex flex-wrap items-end gap-4 text-sm">
        <label className="flex flex-col">
          Time range
          <select
            name="range"
            defaultValue={filters.range}
            className="mt-1 rounded border p-2"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
            <option value="custom">Custom dates</option>
          </select>
        </label>
        <label className="flex flex-col">
          From
          <input
            type="date"
            name="from"
            defaultValue={
              filters.range === "custom" ? (filters.from ?? "") : ""
            }
            className="mt-1 rounded border p-2"
          />
        </label>
        <label className="flex flex-col">
          To
          <input
            type="date"
            name="to"
            defaultValue={filters.range === "custom" ? (filters.to ?? "") : ""}
            className="mt-1 rounded border p-2"
          />
        </label>
        <label className="flex flex-col">
          Sort
          <select
            name="sort"
            defaultValue={filters.sort}
            className="mt-1 rounded border p-2"
          >
            <option value="latest">Latest</option>
            <option value="best">Best</option>
            <option value="worst">Worst</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-black px-4 py-2 text-white">
          Apply
        </button>
      </form>
      <p className="mt-1 text-xs text-gray-500">
        From and To are used when the time range is Custom dates.
      </p>

      <p className="mt-6 text-sm">
        {count === 0
          ? "No reviews in this period."
          : `★ ${average?.toFixed(1)} average from ${count} ${count === 1 ? "review" : "reviews"}`}
      </p>

      <ul className="mt-4 space-y-4">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-lg border p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <p className="mt-2 text-sm">{review.comment}</p>
            <p className="mt-2 text-xs text-gray-500">
              {review.guestName} · {review.roomName} ·{" "}
              {formatDate(review.checkIn)} → {formatDate(review.checkOut)} ·{" "}
              <Link
                href={`/admin/bookings/${review.bookingId}`}
                className="underline"
              >
                View booking
              </Link>
            </p>
          </li>
        ))}
      </ul>
      {count > reviews.length && (
        <p className="mt-4 text-xs text-gray-500">
          Showing the first {reviews.length} of {count}.
        </p>
      )}
    </>
  );
}
