import { prisma } from "@/lib/db";
import { toDbDate, type StayDates } from "./stay-dates";

export function findAvailableRooms({ checkIn, checkOut }: StayDates) {
  return prisma.room.findMany({
    where: {
      bookings: {
        none: {
          status: "CONFIRMED",
          checkIn: { lt: toDbDate(checkOut) },
          checkOut: { gt: toDbDate(checkIn) },
        },
      },
    },
    orderBy: { id: "asc" },
  });
}
