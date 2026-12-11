-- Backstop for the booking logic: the database itself refuses negative seats or prices.
ALTER TABLE "events" ADD CONSTRAINT "events_seats_available_non_negative" CHECK ("seats_available" >= 0);
ALTER TABLE "events" ADD CONSTRAINT "events_ticket_price_non_negative" CHECK ("ticket_price" >= 0);
