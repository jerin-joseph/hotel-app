import { describe, expect, it } from "vitest";
import { parseReviewFilters } from "./review-filters";

const today = "2027-01-20";

describe("parseReviewFilters", () => {
  it("defaults to the last 30 days, latest first", () => {
    expect(parseReviewFilters({}, today)).toEqual({
      range: "30d",
      from: "2026-12-22",
      to: today,
      sort: "latest",
    });
  });

  it("includes today in a 7-day range", () => {
    const filters = parseReviewFilters({ range: "7d" }, today);
    expect(filters.from).toBe("2027-01-14");
    expect(filters.to).toBe(today);
  });

  it("has no date limits for all time", () => {
    const filters = parseReviewFilters({ range: "all", sort: "worst" }, today);
    expect(filters).toEqual({
      range: "all",
      from: null,
      to: null,
      sort: "worst",
    });
  });

  it("uses the dates given for a custom range", () => {
    const filters = parseReviewFilters(
      { range: "custom", from: "2027-01-01", to: "2027-01-05" },
      today,
    );
    expect(filters.from).toBe("2027-01-01");
    expect(filters.to).toBe("2027-01-05");
  });

  it("ignores invalid custom dates", () => {
    const filters = parseReviewFilters(
      { range: "custom", from: "nonsense", to: "2027-02-30" },
      today,
    );
    expect(filters.from).toBeNull();
    expect(filters.to).toBeNull();
  });

  it("falls back to safe defaults for unknown values", () => {
    expect(
      parseReviewFilters({ range: "forever", sort: "random" }, today),
    ).toEqual({
      range: "30d",
      from: "2026-12-22",
      to: today,
      sort: "latest",
    });
  });
});
