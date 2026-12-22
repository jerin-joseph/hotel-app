import { Suspense } from "react";
import { findAvailableRooms } from "@/server/availability";
import { hotelToday, validateStay } from "@/server/stay-dates";
import Link from "next/link";
import { connection } from "next/server";

type SearchParams = { checkIn?: string; checkOut?: string };

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-semibold">Book your stay</h1>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading…</p>}>
        <Search searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Search({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const { checkIn = "", checkOut = "" } = await searchParams;
  const today = hotelToday();

  return (
    <>
      <form className="mt-6 flex flex-wrap items-end gap-4">
        <label className="flex flex-col text-sm">
          Check-in
          <input
            type="date"
            name="checkIn"
            defaultValue={checkIn}
            min={today}
            required
            className="mt-1 rounded border p-2"
          />
        </label>
        <label className="flex flex-col text-sm">
          Check-out
          <input
            type="date"
            name="checkOut"
            defaultValue={checkOut}
            min={today}
            required
            className="mt-1 rounded border p-2"
          />
        </label>
        <button type="submit" className="rounded bg-black px-4 py-2 text-white">
          Search
        </button>
      </form>

      {checkIn && checkOut ? (
        <Results checkIn={checkIn} checkOut={checkOut} today={today} />
      ) : (
        <p className="mt-6 text-gray-500">
          Choose your dates to see which rooms are free.
        </p>
      )}
    </>
  );
}

async function Results({
  checkIn,
  checkOut,
  today,
}: {
  checkIn: string;
  checkOut: string;
  today: string;
}) {
  const check = validateStay({ checkIn, checkOut }, today);
  if (!check.ok) {
    return <p className="mt-6 text-red-600">{check.error}</p>;
  }

  const rooms = await findAvailableRooms({ checkIn, checkOut });
  if (rooms.length === 0) {
    return (
      <p className="mt-6">
        No rooms are free for those dates. Try different dates.
      </p>
    );
  }

  return (
    <section className="mt-6">
      <h2 className="font-medium">
        {rooms.length} {rooms.length === 1 ? "room" : "rooms"} free for{" "}
        {check.nights} {check.nights === 1 ? "night" : "nights"}
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {rooms.map((room) => (
          <li key={room.id} className="rounded-lg border p-4">
            <h3 className="font-medium">{room.name}</h3>
            <p className="mt-2 text-sm text-gray-600">{room.description}</p>
            <Link
              href={`/book?${new URLSearchParams({ roomId: String(room.id), checkIn, checkOut })}`}
              className="mt-4 inline-block rounded bg-black px-3 py-2 text-sm text-white"
            >
              Book this room
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
