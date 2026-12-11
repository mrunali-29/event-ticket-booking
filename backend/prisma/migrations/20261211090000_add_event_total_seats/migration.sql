-- Capacity of each event. For existing events: the seats still free plus those booked.
ALTER TABLE "events" ADD COLUMN "total_seats" INTEGER;
UPDATE "events" SET "total_seats" = "seats_available" + COALESCE(
  (SELECT SUM("tickets") FROM "bookings" WHERE "bookings"."event_id" = "events"."id" AND "status" = 'CONFIRMED'),
  0
);
ALTER TABLE "events" ALTER COLUMN "total_seats" SET NOT NULL;
ALTER TABLE "events" ADD CONSTRAINT "events_total_seats_covers_available" CHECK ("total_seats" >= "seats_available");
