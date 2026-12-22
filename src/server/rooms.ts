import { prisma } from "@/lib/db";

export function listRooms() {
  return prisma.room.findMany({ orderBy: { id: "asc" } });
}

export function getRoom(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.room.findUnique({ where: { id } });
}
