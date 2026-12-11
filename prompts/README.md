# Prompts

AI sessions used to build this project. Each file is the session export, unedited.

| File | Tool | Date | What the session covered |
| --- | --- | --- | --- |
| `01-setup-and-auth-session.zip` | Claude Code (Opus 5.5) | 2026-12-11 | Repo and backend setup, GET /api/health TDD cycle, local PostgreSQL + Prisma User model with an isolated test database, and the auth TDD cycles (register, login with JWT, protected route, admin role guard, admin seed script). |
| `02-events-and-bookings-session.zip` | Claude Code (Opus 5.5) | 2026-12-11 | Events TDD (Event model, admin create/update/delete, validation, duplicate codes, upcoming list, search), bookings TDD (book, overbooking prevention with an atomic conditional update, my bookings, cancel, add seats), the concurrent duplicate-eventCode fix, PUT no longer changing seats, the README Assumptions & Decisions, pushing to GitHub, and a step-by-step explanation of booking, the overbooking fix and why a conditional update was chosen over SELECT FOR UPDATE. |
| `03-frontend-session.zip` | Claude Code (Sonnet 5.5) | 2026-12-11 | The React frontend built test-first (auth pages, events dashboard with filters, booking, My Bookings, admin screens, CORS), then the visual redesign (demo seed data, hero, category chips, event cards, ticket-style bookings, admin table, dark mode, new login pages), moving the ports to 5180 and 4000, and this export. |

The planning chat on claude.ai is linked separately.
