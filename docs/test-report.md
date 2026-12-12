# Test report

Measured on 12 December 2026, on Windows with Node 24 and PostgreSQL 17.

## Totals

| App | Test files | Tests | Passed | Failed |
| --- | --- | --- | --- | --- |
| Backend (Jest + Supertest) | 21 | 160 | 160 | 0 |
| Frontend (Vitest + React Testing Library) | 17 | 134 | 134 | 0 |
| **Total** | **38** | **294** | **294** | **0** |

## Coverage

| App | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| Backend | 98.03% (400/408) | 92.44% (159/172) | 100% (90/90) | 98.70% (381/386) |
| Frontend | 96.02% (556/579) | 94.24% (393/417) | 92.80% (232/250) | 97.13% (475/489) |

**What is measured:** all source files in `src/`, whether or not a test loads them. The generated Prisma client and the test files are left out. Jest's figures also omit `backend/src/server.ts`, the few lines that start the HTTP server; the tests use the app without opening a port.

**Main gaps**

- Backend: a few defensive branches, mostly the fallback for unexpected errors in `errorHandler.ts` and configuration checks in `lib/`.
- Frontend: the start-up file `main.tsx`, and some click handlers, for example booking from the "Selling fast" row and retrying after a failed load.

## How to run the tests

The backend tests need a running PostgreSQL and `backend/.env` with `TEST_DATABASE_URL` set to a database of its own (see `backend/.env.example`). **The tests empty that database.** The frontend tests need neither.

```powershell
cd backend
npm install
npm test                 # tests only
npm run test:coverage    # tests and coverage
```

```powershell
cd frontend
npm install
npm test                 # tests only
npm run test:coverage    # tests and coverage
```

The coverage command prints a table and writes a browsable report to `coverage/index.html` in that folder.

Every push also runs the type check, build and tests for both apps in [GitHub Actions](../.github/workflows/ci.yml).
