# Test Report

Generated on 2026-12-11 with Vitest 5.1.2 on Node.js 26.15. The same suites run on every push in GitHub Actions ([CI workflow](../.github/workflows/ci.yml)), which also uploads JUnit XML and HTML coverage as build artifacts.

## Summary

| Suite | Test files | Tests | Result | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Backend (API) | 8 | 104 | ✅ all passed | 98.15 % | 94.63 % | 100 % | 99.71 % |
| Frontend (SPA) | 13 | 56 | ✅ all passed | 91.06 % | 85.60 % | 86.56 % | 92.58 % |
| **Total** | **19** | **156** | ✅ **all passed** | | | | |

Coverage thresholds are enforced, so the build fails if coverage drops:

- backend: 90 % lines / functions / statements and 85 % branches
- frontend: 85 % lines / statements and 80 % functions / branches

Full verbose output, with every test name and the per-file coverage table:

- [backend-test-output.txt](test-report/backend-test-output.txt)
- [frontend-test-output.txt](test-report/frontend-test-output.txt)

## What the backend tests cover

The backend tests are integration tests. Each one drives the real Express app in-process (Supertest) against a fresh SQLite database, with an injected fixed clock so date rules are deterministic.

| File | Focus |
| --- | --- |
| `app.test.ts` | Health check, JSON 404s, malformed JSON → 400 |
| `auth.test.ts` | Register (201, lower-cased unique email → 409, validation → 400, no self-promotion to admin), login (JWT claims, 401 without account enumeration), admin bootstrap |
| `events.test.ts` | 401 / 403 guards, admin-only create / update / delete, unique case-insensitive event codes (409), payload validation, upcoming-only list ordered by date |
| `search.test.ts` | Name / venue substring (case-insensitive, LIKE-wildcard safe), category, inclusive date and price ranges, date-only bounds, AND-combined filters, `includePast`, bad query → 400 |
| `bookings.test.ts` | Booking record (price snapshot, total, status, timestamp), seats decrease, invalid ticket counts leave seats unchanged, sold out / already started → 422, admin add-seats, per-user booking list, owner-only cancellation, no double cancellation, no cancellation after start, cascade on event delete |
| `eventRepository.test.ts` | Atomic, never-negative seat adjustment |
| `seed.test.ts` | Idempotent admin and demo-data seeding |
| `infrastructure.test.ts` | Config loading, file-backed persistence and migrations, transaction rollback, 500 handler |

## What the frontend tests cover

Component and page tests use Testing Library with user-event, with the API module mocked at its boundary.

| File | Focus |
| --- | --- |
| `eventRules.test.ts`, `format.test.ts` | Sold-out / started / cancellable rules, price and date formatting |
| `client.test.ts` | Bearer token, error → `ApiError`, 401 hook, 204, network failure, query strings |
| `EventCard.test.tsx` | Details shown; **Book disabled when sold out or started** |
| `BookingDialog.test.tsx` | Ticket stepper bounded by 1 and seats available, live total, server error shown |
| `EventsPage.test.tsx` | Listing, search with filters, reset, full booking flow with toast |
| `MyBookingsPage.test.tsx` | Statuses, **Cancel only on cancellable bookings**, confirm-to-cancel |
| `AdminPage.test.tsx` | Create, edit (changed fields only), add seats, delete, server validation errors |
| `LoginPage.test.tsx`, `RegisterPage.test.tsx`, `App.test.tsx` | Auth forms, route guards, admin-only nav, logout, session expiry |

## Re-running

```bash
cd backend  && npm run test:coverage   # or: npm run test:report (adds reports/junit.xml)
cd frontend && npm run test:coverage
```
