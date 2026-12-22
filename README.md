# Hotel Booking App

A booking site for a small hotel with three rooms. Guests can book, manage and review their stay, and staff use an admin area to see bookings, dinners and reviews.

Built with Next.js, TypeScript, Prisma, PostgreSQL and Tailwind CSS.

## Getting started

You need **Node 22** and **Docker**.

```bash
npm install
cp .env.example .env
npm run setup     # starts Postgres, runs migrations, adds demo data
npm run dev
```

Then open http://localhost:3000.

Running `npm run setup` again resets the demo bookings. Their dates are relative to today, so the demo always looks current.

To run the type checks and tests: `npm run check`.

## Trying it out

**Guests**

- `/` to search and book
- `/manage` to view, cancel or choose dinners
- `/review` to leave a review

Demo booking references:

| Reference   | Try                                                  |
| ----------- | ---------------------------------------------------- |
| `STAY-NEXT` | An upcoming stay you can cancel                      |
| `STAY-HERE` | A stay in progress, where tonight's dinner is locked |
| `PAST-REVW` | A finished stay you can review                       |

**Staff**: go to `/admin`.

| Email                    | Password        |
| ------------------------ | --------------- |
| `admin@myhotel.test`     | `admin@123`     |
| `reception@myhotel.test` | `reception@123` |

These are demo accounts created by the seed, not real credentials.

## How it's built

- **One Next.js app** for the public site, admin area and backend, so setup stays simple.
- **Business rules live in `src/server`** as plain TypeScript with no Next.js code. Pages and server actions just call them, and every rule has unit tests.
- **Prisma** for queries, migrations and seeding, with a few hand-written SQL migrations for rules Prisma can't express.
- **Zod** validates every form on the server, and database constraints back it up.
- **Tailwind CSS** for styling, with a few shared styles to keep it consistent.

## Business rules

The brief left some rules open, so here's what I chose.

- **Stays are counted in nights.** Check-out day isn't a night, so one guest can leave and another arrive the same day.
- **No past dates**, at most 30 nights, and bookable up to a year ahead. "Today" is in UK time.
- **No double bookings.** The database refuses overlapping bookings for the same room, even if two people book at the same moment.
- **Booking references** are 8 random characters, without look-alikes like 0/O or 1/I.
- **Guests can cancel** up to the day before check-in. Staff can cancel until the stay ends.
- **Dinner is chosen per night.** It counts for everyone on the booking, and tonight's choice is locked so the kitchen has a fixed number.
- **Reviews** open on check-out day, once per booking.
- **Cancelled bookings** are kept, with who cancelled and when, and the room is freed straight away.

## Security and privacy

- Booking references can't be guessed, and internal IDs are never shown publicly.
- The manage page hides most of the guest's email, and only sends the browser what it displays.
- Staff passwords are hashed with bcrypt. Sessions use an `httpOnly` cookie, and only a hash of the session token is stored.
- Every admin page and action checks the login, not just the layout.

## What I'd do next

- Prices and payments
- Confirmation emails
- Rate limiting on reference lookups and login
- Integration and end-to-end tests
- Pagination for reviews, and dark mode
