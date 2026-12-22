"use client";

import { useState } from "react";
import type { ReviewFilters, ReviewRange } from "@/server/review-filters";

export function ReviewFilterForm({ filters }: { filters: ReviewFilters }) {
  const isCustom = filters.range === "custom";
  const [range, setRange] = useState<ReviewRange>(filters.range);
  const [from, setFrom] = useState(isCustom ? (filters.from ?? "") : "");
  const [to, setTo] = useState(isCustom ? (filters.to ?? "") : "");

  function chooseRange(next: ReviewRange) {
    setRange(next);
    if (next !== "custom") {
      setFrom("");
      setTo("");
    }
  }

  return (
    <form className="mt-6 flex flex-wrap items-end gap-4 text-sm">
      <label className="flex flex-col">
        Time range
        <select
          name="range"
          value={range}
          onChange={(event) => chooseRange(event.target.value as ReviewRange)}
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
          value={from}
          onChange={(event) => {
            setFrom(event.target.value);
            setRange("custom");
          }}
          className="mt-1 rounded border p-2"
        />
      </label>
      <label className="flex flex-col">
        To
        <input
          type="date"
          name="to"
          value={to}
          onChange={(event) => {
            setTo(event.target.value);
            setRange("custom");
          }}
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
  );
}
