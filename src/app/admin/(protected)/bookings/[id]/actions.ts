"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { cancelBookingAsAdmin } from "@/server/admin-bookings";

export type CancelState = { error: string | null };

export async function cancelBookingAction(
  bookingId: number,
  _previous: CancelState,
  _formData: FormData,
): Promise<CancelState> {
  await requireAdmin();
  const result = await cancelBookingAsAdmin(bookingId);
  if (!result.ok) return { error: result.error };
  redirect(`/admin/bookings/${bookingId}`);
}
