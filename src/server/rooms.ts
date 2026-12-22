import { prisma } from "@/lib/db";

export function listRooms() {
  return prisma.room.findMany({ orderBy: { id: "asc" } });
}
