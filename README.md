# Event Ticket Booking System

A TDD kata: an event ticket booking system built test-first.

- **Backend:** Node.js + TypeScript + Express, PostgreSQL (Prisma), Jest + Supertest
- **Frontend:** React + Vite + Tailwind

## Setup

_To be completed._

## Assumptions & Decisions

### Authentication

- **Passwords are hashed with `bcryptjs`** (10 rounds). It is pure JavaScript, so `npm install` needs no native build tools on Windows; the speed cost does not matter at this scale. The hash never leaves the service layer.
- **Login tokens are JWTs that expire after 1 hour**, signed with HS256 using `JWT_SECRET`. Verification pins the algorithm. There are no refresh tokens: after an hour the user logs in again.
- **The role lives in the signed token**, so a client cannot change it. A role change takes effect at the next login.
- **Registration always creates a `USER`**, whatever the body says. The only admin is created by `npm run db:seed` from `ADMIN_*` in `.env`, and re-running the seed never resets that admin's password.
- **Login answers 401 "Invalid email or password"** for both an unknown email and a wrong password, so it does not reveal which emails are registered.
- Passwords need at least 8 characters; emails get a pragmatic `something@something.tld` check, not full RFC 5322.
- Missing or bad token → 401; logged in with the wrong role → 403.

### Events

- **Every `/api/events` route needs a logged-in user.** Anyone logged in can list and search; only an `ADMIN` can create, update or delete (a `USER` gets 403).
- **Money is an integer in paise/cents** (`ticketPrice: 150000` = ₹1,500.00), never a float, so there are no rounding errors. Search prices (`minPrice`, `maxPrice`) use the same unit. A price of 0 (a free event) is allowed.
- **`seatsAvailable` is a non-negative integer**; 0 is allowed (sold out).
- **`dateTime` must be an ISO 8601 string** (`2027-01-31` or `2027-01-31T19:30:00Z`) and is stored in UTC. Loose strings such as "next friday" are rejected, not guessed at. Creating an event in the past is not blocked; it simply never appears in listings.
- **`eventCode` is unique and case-sensitive**; text fields are trimmed before saving. A duplicate code gives 409 "An event with code X already exists".
- **Updates use `PUT` with the full event**, validated exactly like create. An event may keep its own code; taking another event's code gives 409.
- **An unknown id gives 404 "Event not found"**, including ids that are not UUIDs.
- **Deleting an event returns 204. Deleting an event that has bookings is blocked with 409** rather than deleting the bookings with it, so no user loses a booking silently. The admin has to deal with those bookings first. (Bookings arrive in Step 9; that is when this rule gets its test and implementation.)
- **"Upcoming" means `dateTime` is after the current moment.** `GET /api/events` and `/api/events/search` return only upcoming events, soonest first.
- **Search filters are all optional and combine with AND.** `name` and `venue` match partially, ignoring case. `category` ignores case. `from`/`to` and `minPrice`/`maxPrice` are inclusive; a date-only `to` (`2027-01-31`) covers the whole day. A range with min above max, or a malformed value, gives 400.
- Validation stops at the first bad field and returns `{ "message": "..." }` naming it, like the auth routes.
- The duplicate-code check runs before the insert. Two admins saving the same code at the same moment would hit the database's unique index and get a 500 instead of a 409; that race is accepted for now.

### Testing

- Tests run against a separate PostgreSQL database (`TEST_DATABASE_URL`), which is migrated once per run and emptied before every test.

## My AI Usage

_To be completed._

## Test Report

_To be completed._
