import { Suspense } from "react";
import Link from "next/link";
import { getRoom } from "@/server/rooms";
import { hotelToday, validateStay } from "@/server/stay-dates";
import { BookingForm } from "./booking-form";
import { connection } from "next/server";

type SearchParams = { roomId?: string; checkIn?: string; checkOut?: string };

export default function BookPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="mx-auto max-w-xl p-8">
      <Link href="/" className="text-sm text-gray-600">
        ← Back to search
      </Link>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading…</p>}>
        <BookingDetails searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BookingDetails({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const { roomId = "", checkIn = "", checkOut = "" } = await searchParams;
  const stay = validateStay({ checkIn, checkOut }, hotelToday());
  const room = await getRoom(Number(roomId));

  if (!stay.ok || !room) {
    return (
      <p className="mt-6">
        This booking link isn&apos;t valid any more. Please start a new search.
      </p>
    );
  }

  return (
    <>
      <h1 className="mt-4 text-2xl font-semibold">{room.name}</h1>
      <p className="mt-2 text-gray-600">
        {checkIn} → {checkOut} · {stay.nights}{" "}
        {stay.nights === 1 ? "night" : "nights"}
      </p>
      <BookingForm
        roomId={room.id}
        checkIn={checkIn}
        checkOut={checkOut}
        capacity={room.capacity}
      />
    </>
  );
}
