import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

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

const admins = [
  {
    email: "manager@hotel.test",
    name: "Hotel Manager",
    password: "manager-password",
  },
  {
    email: "reception@hotel.test",
    name: "Reception",
    password: "reception-password",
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
  for (const admin of admins) {
    const passwordHash = await bcrypt.hash(admin.password, 12);
    await prisma.adminUser.upsert({
      where: { email: admin.email },
      update: { name: admin.name, passwordHash },
      create: { email: admin.email, name: admin.name, passwordHash },
    });
  }
  console.log(`Seeded ${admins.length} admin accounts`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
