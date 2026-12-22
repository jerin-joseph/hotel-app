-- CreateTable
CREATE TABLE "booking_dinners" (
    "booking_id" INTEGER NOT NULL,
    "date" DATE NOT NULL,

    CONSTRAINT "booking_dinners_pkey" PRIMARY KEY ("booking_id","date")
);

-- CreateIndex
CREATE INDEX "booking_dinners_date_idx" ON "booking_dinners"("date");

-- AddForeignKey
ALTER TABLE "booking_dinners" ADD CONSTRAINT "booking_dinners_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
