import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import { addDays, hotelToday, toDbDate } from "../src/server/stay-dates";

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
    email: "admin@myhotel.test",
    name: "System Admin",
    password: "admin@123",
  },
  {
    email: "reception@myhotel.test",
    name: "Reception",
    password: "reception@123",
  },
];
type DemoBooking = {
  reference: string;
  room: string;
  from: number; // days from today
  nights: number;
  guests: number;
  name: string;
  email: string;
  dinners?: number[]; // days from today
  cancelled?: boolean;
  review?: { rating: number; comment: string };
};

const demoBookings: DemoBooking[] = [
  {
    reference: "STAY-HERE",
    room: "City View",
    from: -1,
    nights: 3,
    guests: 1,
    name: "Priya Shah",
    email: "priya@example.com",
    dinners: [-1, 0, 1],
  },
  {
    reference: "PENT-HSE2",
    room: "Penthouse Suite",
    from: 1,
    nights: 4,
    guests: 2,
    name: "Tom Berg",
    email: "tom@example.com",
    dinners: [1, 2],
  },
  {
    reference: "STAY-NEXT",
    room: "Beach View",
    from: 3,
    nights: 3,
    guests: 2,
    name: "Ana Costa",
    email: "ana@example.com",
    dinners: [3, 4],
  },
  {
    reference: "PAST-REVW",
    room: "City View",
    from: -6,
    nights: 3,
    guests: 2,
    name: "Sam Carter",
    email: "sam@example.com",
  },
  {
    reference: "CANC-ED22",
    room: "Beach View",
    from: 8,
    nights: 2,
    guests: 1,
    name: "Leo Martin",
    email: "leo@example.com",
    cancelled: true,
  },
];

const pastReviews = [
  {
    rating: 5,
    comment: "Wonderful stay. Breakfast with the sea view was unforgettable.",
    name: "Olivia Brown",
  },
  {
    rating: 4,
    comment: "Great room and friendly staff. Dinner was lovely.",
    name: "Raj Patel",
  },
  {
    rating: 2,
    comment: "Nice room, but it was noisy late at night.",
    name: "Emma Wilson",
  },
  {
    rating: 5,
    comment: "Perfect weekend away. We'll be back.",
    name: "Kenji Sato",
  },
  {
    rating: 3,
    comment: "Comfortable, though the shower was a bit weak.",
    name: "Grace Lee",
  },
  {
    rating: 4,
    comment: "Lovely views from the penthouse.",
    name: "Mateo Garcia",
  },
  {
    rating: 1,
    comment: "The heating didn't work on our first night.",
    name: "Hannah Kim",
  },
  {
    rating: 5,
    comment: "Best hotel we've stayed in this year.",
    name: "Daniel Novak",
  },
];

pastReviews.forEach((review, i) => {
  demoBookings.push({
    reference: `PREV-RVW${i + 2}`,
    room: rooms[i % rooms.length].name,
    from: -(12 + i * 9),
    nights: 2,
    guests: 1 + (i % 2),
    name: review.name,
    email: `guest${i + 2}@example.com`,
    review: { rating: review.rating, comment: review.comment },
  });
});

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

  // Demo bookings are rebuilt from scratch on every run, relative to today.
  await prisma.$transaction([
    prisma.review.deleteMany(),
    prisma.bookingDinner.deleteMany(),
    prisma.booking.deleteMany(),
  ]);

  const today = hotelToday();
  for (const demo of demoBookings) {
    const room = await prisma.room.findUniqueOrThrow({
      where: { name: demo.room },
    });
    const checkIn = addDays(today, demo.from);
    const checkOut = addDays(today, demo.from + demo.nights);

    await prisma.booking.create({
      data: {
        reference: demo.reference,
        roomId: room.id,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(checkOut),
        guests: demo.guests,
        guestName: demo.name,
        guestEmail: demo.email,
        status: demo.cancelled ? "CANCELLED" : "CONFIRMED",
        cancelledAt: demo.cancelled ? new Date() : null,
        cancelledBy: demo.cancelled ? "GUEST" : null,
        dinners: {
          create: (demo.dinners ?? []).map((day) => ({
            date: toDbDate(addDays(today, day)),
          })),
        },
        review: demo.review
          ? {
              create: {
                ...demo.review,
                createdAt: new Date(`${checkOut}T12:00:00Z`),
              },
            }
          : undefined,
      },
    });
  }
  console.log(`Seeded ${demoBookings.length} demo bookings`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
