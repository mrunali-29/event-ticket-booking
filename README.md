# Event Ticket Booking System

[![CI](https://github.com/mrunali-29/event-ticket-booking/actions/workflows/ci.yml/badge.svg)](https://github.com/mrunali-29/event-ticket-booking/actions/workflows/ci.yml)

## Project overview

A web app for booking event tickets, built test-first as a TDD kata. Visitors create an account, browse and search upcoming events (concerts, conferences, sports and theatre), book tickets and cancel their bookings. An admin manages the events and their seats. Booking is safe under load: two people can never get the same last seat.

## Features

**For users**

- Register and log in (JWT); the session ends after one hour.
- Browse upcoming events, with a featured event, a "Selling fast" row and category tiles.
- Search by name, venue, category, date range and price range.
- Open an event to see its details, and book one or more tickets with a live total.
- See your bookings, with a count and total of the confirmed ones, and cancel them before the event starts.
- Light and dark mode, on desktop and phone.

**For admins**

- Add, edit and delete events, and add seats.
- An event that has bookings cannot be deleted.

**API**

| Method and path | Who | Does |
| --- | --- | --- |
| `GET /api/health` | anyone | Health check |
| `POST /api/auth/register` | anyone | Create a `USER` account |
| `POST /api/auth/login` | anyone | Return a token |
| `GET /api/auth/me` | logged in | The current user |
| `GET /api/events` | logged in | Upcoming events |
| `GET /api/events/search` | logged in | Upcoming events matching the filters |
| `POST /api/events` | admin | Create an event |
| `PUT /api/events/:id` | admin | Update an event |
| `DELETE /api/events/:id` | admin | Delete an event without bookings |
| `POST /api/events/:id/add-seats` | admin | Add seats |
| `POST /api/events/:id/book` | logged in | Book tickets |
| `GET /api/bookings/me` | logged in | Your bookings |
| `POST /api/bookings/:id/cancel` | booking owner | Cancel a booking |

### Extra: event guests (lineup)

This goes beyond the spec.

Each event can list who is appearing: headliners, speakers, athletes or cast.

- A guest has a **name** and a **role** (both required, e.g. "Headliner", "Keynote speaker", "Lead actor", "Team captain"). An event has **0 to 10** guests, and deleting the event deletes them.
- Admins send `guests: [{ "name": "...", "role": "..." }]` in `POST /api/events` or `PUT /api/events/:id`. **The list replaces the old one**, and its order is the lineup order. Leaving `guests` out of a PUT keeps the current lineup; `[]` clears it. Users can't change guests (403).
- `GET /api/events`, search and the other event responses include each event's `guests` in order.
- In the app, event cards show who is featuring, clicking an event opens a details page with the full lineup (titled Artists, Speakers, Athletes or Cast), and the admin form can add, remove and reorder guests.
- The demo events are seeded with made-up names.

## Tech stack

| Part | Tools |
| --- | --- |
| Backend | Node.js, TypeScript, Express 5, Prisma 7, PostgreSQL |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query |
| Tests | Jest and Supertest (backend); Vitest and React Testing Library (frontend) |
| CI | GitHub Actions: type check, build and tests on every push |

## Architecture

```mermaid
flowchart LR
    UI["React app<br/>localhost:5180"] -->|"JSON over HTTP<br/>with a JWT"| routes
    subgraph api["Express API on localhost:4000"]
        direction LR
        routes[Routes] --> controllers[Controllers] --> services[Services] --> repositories[Repositories]
    end
    repositories -->|Prisma| db[("PostgreSQL")]
```

Each request passes down through four layers in `backend/src/`:

- **Routes** map a URL to a controller and apply the login and role checks (`middleware/`).
- **Controllers** read the request, validate it (`validation/`) and send the response.
- **Services** hold the business rules, such as "no booking after the event starts".
- **Repositories** are the only layer of the request path that talks to the database.

Errors thrown anywhere reach one error handler, which answers with `{ "message": "..." }`.

## Local setup

You need Node.js (tested with 24) and PostgreSQL (tested with 17). The commands are for PowerShell.

**1. Create two databases**, in `psql` or pgAdmin. The second one is only for tests, which empty it.

```sql
CREATE DATABASE event_booking_dev;
CREATE DATABASE event_booking_test;
```

**2. Start the backend** (http://localhost:4000):

```powershell
cd backend
npm install
copy .env.example .env      # first time only
```

Edit `backend/.env`: put your PostgreSQL password into both database URLs and set `JWT_SECRET` to a long random string. Keep `PORT=4000`. Then:

```powershell
npx prisma migrate deploy   # create the tables
npm run db:seed             # the admin, plus 10 demo events with guests (safe to re-run)
npm run dev
```

**3. Start the frontend** (http://localhost:5180), in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Port 5180 must be free: the backend only accepts browser requests from `FRONTEND_ORIGIN` (default `http://localhost:5180`).

**4. Log in.** Register a new account to use the app as a user. To use the admin screens, log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `backend/.env`.

Tests: `npm test` in either folder.

## Screenshots

All screenshots are in [docs/screenshots/](docs/screenshots/), taken with the demo data.

| | |
| --- | --- |
| **Events** ![Events page with a featured event](docs/screenshots/02-events.png) | **Event cards** ![Grid of event cards](docs/screenshots/03-event-cards.png) |
| **Event details** ![Details of a conference](docs/screenshots/04-event-details.png) | **Booking confirmed** ![Booking confirmation](docs/screenshots/05-booking-confirmed.png) |
| **My bookings** ![List of bookings](docs/screenshots/06-my-bookings.png) | **Manage events (admin)** ![Admin table of events](docs/screenshots/07-admin.png) |
| **Guest editor (admin)** ![Editing an event's guests](docs/screenshots/08-admin-guests.png) | **Dark mode** ![Events page in dark mode](docs/screenshots/09-dark-mode.png) |
| **Log in** ![Log in page](docs/screenshots/01-login.png) | **On a phone**<br><img src="docs/screenshots/10-mobile.png" alt="Events page on a phone" width="240"> |

## Test report

297 tests pass (163 backend, 134 frontend), with over 95% line coverage in both apps. See [docs/test-report.md](docs/test-report.md).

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
- **`totalSeats` is the capacity**: the starting seats plus any added later. The API sets it; booking and cancelling don't change it. The frontend uses it to show how full an event is.
- **`dateTime` must be an ISO 8601 string** (`2027-01-31` or `2027-01-31T19:30:00Z`) and is stored in UTC. Loose strings such as "next friday" are rejected, not guessed at. Creating an event in the past is not blocked; it simply never appears in listings.
- **`eventCode` is unique and case-sensitive**; text fields are trimmed before saving. A duplicate code gives 409 "An event with code X already exists".
- **Updates use `PUT` with all the event's details except seats**, validated like create. An event may keep its own code; taking another event's code gives 409.
- **An unknown id gives 404 "Event not found"**, including ids that are not UUIDs.
- **Deleting an event returns 204. Deleting an event that has bookings is blocked with 409** rather than deleting the bookings with it, so no user loses a booking silently. This counts cancelled bookings too: they are the booking history, so an event with any booking stays. The bookings foreign key is `ON DELETE RESTRICT`, so the database itself refuses the delete and the API turns that into 409; there is no separate "has bookings?" query that a new booking could slip past.
- **"Upcoming" means `dateTime` is after the current moment.** `GET /api/events` and `/api/events/search` return only upcoming events, soonest first.
- **Search filters are all optional and combine with AND.** `name` and `venue` match partially, ignoring case. `category` ignores case. `from`/`to` and `minPrice`/`maxPrice` are inclusive; a date-only `to` (`2027-01-31`) covers the whole day. A range with min above max, or a malformed value, gives 400.
- Validation stops at the first bad field and returns `{ "message": "..." }` naming it, like the auth routes.
- **The unique index is what guarantees one event per code.** The service checks for the code first (the usual case), and if two requests race past that check, the database's unique-constraint error (Prisma `P2002`) is turned into the same 409.
- **`PUT` never changes `seatsAvailable`.** Seats change only through booking, cancelling and add-seats, each an atomic update, so an admin editing an event can't undo seats that bookings just took. A `seatsAvailable` in a PUT body is ignored and not required (ignored rather than rejected, so a form can send the whole event back). To add seats, use `POST /api/events/:id/add-seats`; seats are set directly only when the event is created.
- **The database also refuses negative seats or prices** (CHECK constraints), as a backstop behind the application's checks.

### Bookings

- **Any logged-in user can book, admins included.** `POST /api/events/:id/book` with `{ "tickets": n }` returns 201 with the booking.
- **`tickets` (and `seats` in add-seats) must be a JSON whole number of at least 1.** `"2"`, `2.5`, `0`, `null` and a missing value all give 400; strings are not converted to numbers.
- **The price is fixed at booking time.** `totalPrice = ticketPrice × tickets` is stored on the booking in paise/cents and never recalculated, so a later price change does not touch existing bookings.
- **Totals must fit a PostgreSQL `INTEGER`** (up to 2,147,483,647 paise, about ₹2.1 crore per booking). A larger total gives 400 "book fewer tickets" instead of an overflow. The same limit applies to seats per event.
- **Booking and cancelling close when the event starts** (`dateTime` is now or earlier): both give 400 after that.
- **Not enough seats gives 409**, and nothing changes.

#### Preventing overbooking (Step 10)

Seats are taken with one **atomic conditional update** inside the transaction that creates the booking:

```sql
UPDATE events SET seats_available = seats_available - n
WHERE id = $1 AND seats_available >= n AND date_time > now()
```

If it changes no row, there were not enough seats (or the event had started), and the API answers 409 (or 400). If it changes the row, PostgreSQL holds that row's lock until the transaction commits. A second request for the same event waits on the lock, then checks `seats_available >= n` again against the new value, so two requests can never both take the last seat. The price is read after the update, while the row is locked.

I chose this over `SELECT ... FOR UPDATE` in a transaction because it is one statement with no read-then-write gap, and Prisma supports it directly (`updateMany` with `decrement`), so no raw SQL is needed. The lock is held only for that statement and the booking insert. A test fires 10 bookings at once for the last seat: exactly one gets 201 and seats end at 0. The CHECK constraint (`seats_available >= 0`) would still stop a negative count if a future code path got this wrong.

#### My bookings and cancelling

- **`GET /api/bookings/me` returns all of the caller's bookings, cancelled ones included**, newest first, each with its event.
- **Only the booking's owner can cancel it.** Anyone else gets 403, admins included: an admin manages events, not other people's bookings.
- **Cancelling is one transaction:** the status becomes `CANCELLED` and the tickets go back to the event's seats together. The status change is itself conditional (`WHERE status = 'CONFIRMED'`), so two cancels at the same moment refund the seats once; the second gets 409.
- The checks run in this order: unknown booking 404, not the owner 403, event already started 400, already cancelled 409.
- **Cancelled bookings stay in the database** with their status, so the history is kept.

#### Adding seats (Step 12)

- **`POST /api/events/:id/add-seats` with `{ "seats": n }` is admin-only** and returns 200 with the updated event.
- It is an atomic increment (`seats_available = seats_available + n`), so it never overwrites seats that a booking takes at the same moment.

### Testing

- Tests run against a separate PostgreSQL database (`TEST_DATABASE_URL`), which is migrated once per run and emptied before every test.

### Frontend

- **The JWT is kept in `localStorage`** and sent as a `Bearer` header. When the API rejects it (after 1 hour), the user is logged out.
- **Hiding the admin screens is only a convenience**; the API is what refuses a `USER`.
- **Prices are typed and shown in rupees** and converted to paise for the API. Dates are shown in the viewer's time zone, and a date filter covers that whole local day.
- **"Manage events" lists upcoming events only**, because the API has no endpoint for past ones.

## My AI Usage

TODO: written by me
