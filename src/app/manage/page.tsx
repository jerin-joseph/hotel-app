import { ManageBooking } from "./manage-booking";

export default function ManagePage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">Manage your booking</h1>
      <p className="mt-2 text-gray-600">
        Enter the reference you received when you booked.
      </p>
      <ManageBooking />
    </main>
  );
}
