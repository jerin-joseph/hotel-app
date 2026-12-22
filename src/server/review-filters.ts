import { addDays, isValidDate } from "./stay-dates";

const RANGES = ["7d", "30d", "90d", "all", "custom"] as const;
const SORTS = ["latest", "best", "worst"] as const;
const RANGE_DAYS = { "7d": 7, "30d": 30, "90d": 90 } as const;

export type ReviewRange = (typeof RANGES)[number];
export type ReviewSort = (typeof SORTS)[number];

export type ReviewFilters = {
  range: ReviewRange;
  from: string | null;
  to: string | null;
  sort: ReviewSort;
};

type RawParams = { range?: string; from?: string; to?: string; sort?: string };

function pick<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export function parseReviewFilters(
  params: RawParams,
  today: string,
): ReviewFilters {
  const range = pick(params.range, RANGES, "30d");
  const sort = pick(params.sort, SORTS, "latest");

  if (range === "all") return { range, from: null, to: null, sort };

  if (range === "custom") {
    const from = params.from && isValidDate(params.from) ? params.from : null;
    const to = params.to && isValidDate(params.to) ? params.to : null;
    return { range, from, to, sort };
  }

  return {
    range,
    from: addDays(today, -(RANGE_DAYS[range] - 1)),
    to: today,
    sort,
  };
}
