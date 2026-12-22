import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { formatDate } from "@/lib/format";
import { listReviews } from "@/server/admin-bookings";
import { parseReviewFilters } from "@/server/review-filters";
import { hotelToday } from "@/server/stay-dates";
import { ReviewFilterForm } from "./review-filter-form";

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
      <ReviewFilterForm key={JSON.stringify(filters)} filters={filters} />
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
