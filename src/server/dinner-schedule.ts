export type DinnerEntry = {
  bookingId: number;
  roomName: string;
  guestName: string;
  guests: number;
};
export type DinnerDay = {
  date: string;
  total: number;
  final: boolean;
  entries: DinnerEntry[];
};

export function groupDinners(
  dates: string[],
  dinners: (DinnerEntry & { date: string })[],
  today: string,
): DinnerDay[] {
  return dates.map((date) => {
    const entries = dinners
      .filter((dinner) => dinner.date === date)
      .map(({ bookingId, roomName, guestName, guests }) => ({
        bookingId,
        roomName,
        guestName,
        guests,
      }));
    return {
      date,
      total: entries.reduce((sum, entry) => sum + entry.guests, 0),
      final: date === today,
      entries,
    };
  });
}
