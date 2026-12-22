-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "CancelledBy" AS ENUM ('GUEST', 'ADMIN');

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "cancelled_at" TIMESTAMP(3),
ADD COLUMN     "cancelled_by" "CancelledBy",
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED';

-- Cancelled bookings should no longer block the room.
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_no_overlap";

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_no_overlap"
  EXCLUDE USING gist (
    "room_id" WITH =,
    daterange("check_in", "check_out", '[)') WITH &&
  ) WHERE ("status" = 'CONFIRMED');

-- A cancelled booking must record when and by whom; a confirmed one must not.
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_cancellation_check" CHECK (
    ("status" = 'CANCELLED') = ("cancelled_at" IS NOT NULL AND "cancelled_by" IS NOT NULL)
  );