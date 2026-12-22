import { ManageBooking } from "../manage/manage-booking";

export default function ReviewPage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">Review your stay</h1>
      <p className="mt-2 text-gray-600">
        Enter your booking reference to leave a review.
      </p>
      <ManageBooking />
    </main>
  );
}
