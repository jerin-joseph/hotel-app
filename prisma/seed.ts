import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const rooms = [
  {
    name: "Beach View",
    description:
      "Wake up to the sea, with a private balcony overlooking the beach. Double bed.",
  },
  {
    name: "City View",
    description:
      "Floor-to-ceiling windows over the city skyline, lit up at night. Double bed.",
  },
  {
    name: "Penthouse Suite",
    description:
      "Top floor, with a separate lounge and panoramic views over the sea and city. Double bed.",
  },
];

async function main() {
  for (const room of rooms) {
    await prisma.room.upsert({
      where: { name: room.name },
      update: room,
      create: room,
    });
  }
  console.log(`Seeded ${rooms.length} rooms`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
