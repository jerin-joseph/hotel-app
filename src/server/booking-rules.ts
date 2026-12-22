type Stay = { checkIn: string; checkOut: string };
type BookingStatus = "CONFIRMED" | "CANCELLED";

export type StayPhase = "upcoming" | "in-stay" | "completed";

export function stayPhase(
  { checkIn, checkOut }: Stay,
  today: string,
): StayPhase {
  if (today < checkIn) return "upcoming";
  if (today < checkOut) return "in-stay";
  return "completed";
}

export function canGuestCancel(
  booking: Stay & { status: BookingStatus },
  today: string,
): boolean {
  return (
    booking.status === "CONFIRMED" && stayPhase(booking, today) === "upcoming"
  );
}

export function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at < 1) return "***";
  return `${email[0]}***${email.slice(at)}`;
}
