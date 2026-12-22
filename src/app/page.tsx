import { Suspense } from "react";
import { connection } from "next/server";
import { listRooms } from "@/server/rooms";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-semibold">Our rooms</h1>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading rooms…</p>}>
        <RoomList />
      </Suspense>
    </main>
  );
}

async function RoomList() {
  await connection();
  const rooms = await listRooms();

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-3">
      {rooms.map((room) => (
        <li key={room.id} className="rounded-lg border p-4">
          <h2 className="font-medium">{room.name}</h2>
          <p className="mt-2 text-sm text-gray-600">{room.description}</p>
          <p className="mt-2 text-xs text-gray-500">
            Up to {room.capacity} guests
          </p>
        </li>
      ))}
    </ul>
  );
}
