# 🎟️ Encore: Event Ticket Booking System

[![CI](https://github.com/Hxxrshh/Event-Ticket-Booking/actions/workflows/ci.yml/badge.svg)](https://github.com/Hxxrshh/Event-Ticket-Booking/actions/workflows/ci.yml)

A full-stack event ticket booking system built test-first. Users register, browse and search upcoming concerts, conferences, sports and theatre, book tickets and manage their bookings. Admins manage the event catalogue and seat inventory.

- **Backend:** Node.js · TypeScript · Express 5 · SQLite (Node's built-in `node:sqlite`) · JWT · Zod
- **Frontend:** React 19 · TypeScript · Tailwind CSS v4 · React Router · Vite
- **Quality:** Vitest · Supertest · Testing Library · 156 tests · ~98 % backend / ~91 % frontend line coverage
- **DevOps:** Multi-stage Docker images · docker-compose · nginx reverse proxy · GitHub Actions CI with a containerised smoke test · Dependabot

![Events dashboard](docs/screenshots/02-events-dashboard.png)

---

## Contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Architecture](#architecture)
4. [Getting started](#getting-started) (local and Docker)
5. [API reference](#api-reference)
6. [Business rules](#business-rules)
7. [Testing & test report](#testing--test-report)
8. [CI/CD](#cicd)
9. [Design decisions](#design-decisions)
10. [My AI Usage](#my-ai-usage)

---

## Features

**Customers**
- Register and log in (JWT; the session survives reloads and expires cleanly)
- Dashboard of upcoming events, soonest first
- Search and filter by name, venue, category, date range and price range
- **Book** with a ticket stepper and live total. The button is disabled, with the reason shown, when an event is **sold out** or **already started**
- **My Bookings**: every booking with its status (confirmed / cancelled / completed), and **Cancel** only where cancellation is still allowed

**Admins**
- Create, edit and delete events (edits send only the changed fields)
- Add seats to any event, which re-opens sold-out events
- See every event, past ones included

**Platform**
- Consistent JSON errors (`{ error, code, details }`) with meaningful status codes (400 / 401 / 403 / 404 / 409 / 422)
- Responsive, accessible UI (labelled controls, dialogs with Escape-to-close, `aria-live` toasts)
- Demo data and an admin account are seeded on first start

## Screenshots

| | |
| --- | --- |
| **Login**<br>![Login](docs/screenshots/01-login.png) | **Search & filters**<br>![Search](docs/screenshots/03-search-filters.png) |
| **Booking dialog**<br>![Booking dialog](docs/screenshots/04-booking-dialog.png) | **Booking confirmed**<br>![Booking confirmed](docs/screenshots/05-booking-confirmed.png) |
| **My Bookings**<br>![My bookings](docs/screenshots/07-my-bookings.png) | **Cancel confirmation**<br>![Cancel](docs/screenshots/06-cancel-confirm.png) |
| **Admin console**<br>![Admin](docs/screenshots/08-admin-console.png) | **Admin: create event**<br>![Create event](docs/screenshots/09-admin-create-event.png) |
| **Admin: add seats**<br>![Add seats](docs/screenshots/10-admin-add-seats.png) | **Mobile**<br><img src="docs/screenshots/11-mobile-events.png" width="260" alt="Mobile view"> |

## Architecture

```
┌────────────── Browser ──────────────┐        ┌──────────────────── API (Express) ─────────────────────┐
│ React SPA (Vite, Tailwind)          │  /api  │ routes ─► Zod schemas ─► services ─► repositories ─►    │
│  pages ─► components ─► api client ─┼───────►│ (HTTP)    (validation)  (business   (SQLite via     SQLite│
│  AuthContext · useResource hook     │  JWT   │                          rules)     node:sqlite)   file  │
└─────────────────────────────────────┘        │ authenticate / requireRole · central errorHandler       │
          ▲ served by nginx (Docker)           └────────────────────────────────────────────────────────┘
```

The backend uses a layered, SOLID design:

| Layer | Responsibility | Examples |
| --- | --- | --- |
| **Routes** | HTTP only: parse input, call a service, shape the response | `eventRoutes.ts`, `bookingRoutes.ts` |
| **Schemas** | Validation and normalisation with Zod (e.g. codes upper-cased, dates to UTC ISO) | `eventSchemas.ts` |
| **Services** | Business rules, independent of HTTP and SQL | `EventService`, `BookingService`, `AuthService` |
| **Ports** | Interfaces the services depend on (Dependency Inversion) | `EventRepository`, `UnitOfWork`, `TokenService`, `PasswordHasher`, `Clock` |
| **Adapters** | Concrete implementations | `SqliteEventRepository`, `JwtTokenService`, `BcryptPasswordHasher` |
| **Composition root** | The only place that wires concrete classes together | `container.ts` |

```
backend/
  src/
    app.ts · server.ts · container.ts
    config/  db/ (AppDatabase, migrations, UnitOfWork)
    http/middleware/ (authenticate, errorHandler)
    modules/
      auth/      AuthService, TokenService, PasswordHasher, schemas, routes
      users/     User, UserRepository
      events/    Event, EventService, EventRepository, schemas, routes
      bookings/  Booking, BookingService, BookingRepository, schemas, routes
    seed/ · scripts/ · shared/ (errors, Clock)
  tests/        integration + unit tests, helpers (FixedClock, fixtures)
frontend/
  src/
    api/ (ApiClient, endpoints, types)  auth/ (AuthContext, guards, session)
    components/ (EventCard, BookingDialog, EventFilters, EventFormDialog, ui…)
    pages/ (Events, MyBookings, Admin, Login, Register)  lib/ (rules, format, useResource)
  nginx/default.conf.template
docs/  screenshots, test report
.github/workflows/ci.yml · docker-compose.yml
```

## Getting started

### Prerequisites

- **Node.js 22.13 or newer** (Node 26 LTS recommended). SQLite is built into Node, so there's no database server to install and no native add-ons to compile.
- npm 10+
- *(optional)* Docker with Compose v2, for the containerised setup

### Option A: run locally (two terminals)

```bash
git clone https://github.com/Hxxrshh/Event-Ticket-Booking.git
cd Event-Ticket-Booking

# 1) API: http://localhost:4000
cd backend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev                   # creates ./data/app.db, the admin account and demo events

# 2) Web app: http://localhost:5173 (proxies /api to :4000)
cd ../frontend
npm install
npm run dev
```

Open **http://localhost:5173** and log in as the seeded admin, or register a new customer account.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@tickets.local` | `Admin@12345` |

> These come from `backend/.env`. Change them for anything other than local development. Run `npm run seed` at any time to re-apply the admin account; demo events are only added when the catalogue is empty.

Production build without Docker: `cd backend && npm run build && npm start`, then `cd frontend && npm run build` and serve `frontend/dist` with any static server that proxies `/api`.

### Option B: Docker Compose (whole stack)

```bash
cp .env.example .env          # set JWT_SECRET and ADMIN_PASSWORD
docker compose up --build
```

Open **http://localhost:8080**. nginx serves the SPA and reverse-proxies `/api` to the API container. The SQLite database lives on the `api-data` volume, so it survives rebuilds; `docker compose down -v` wipes it.

### Configuration

| Variable (backend) | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DATABASE_PATH` | `./data/app.db` | SQLite file (created automatically) |
| `JWT_SECRET` | dev-only fallback | **Required in production** |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | — | Admin account ensured at start-up |
| `SEED_DEMO_DATA` | `false` | Load demo events when the catalogue is empty |
| `BCRYPT_ROUNDS` | `10` | Password hashing cost |

Frontend: `VITE_API_URL` (default `/api`) at build time; `API_UPSTREAM` (default `http://api:4000`) for the nginx container at run time.

## API reference

All routes except `/api/health` and `/api/auth/*` need `Authorization: Bearer <token>`. Money is sent and returned in major units (e.g. `49.99`) and stored internally as integer cents.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | public | Liveness check |
| `POST` | `/api/auth/register` | public | `{ name, email, password }` → `201 { token, user }` |
| `POST` | `/api/auth/login` | public | `{ email, password }` → `{ token, user }` |
| `GET` | `/api/events` | user | Upcoming events, soonest first |
| `GET` | `/api/events/search` | user | Query: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`, `includePast` |
| `GET` | `/api/events/:id` | user | One event |
| `POST` | `/api/events` | **admin** | Create: `{ code, name, venue, category, startsAt, price, seatsAvailable, description? }` |
| `PUT` | `/api/events/:id` | **admin** | Update any subset of the fields above |
| `DELETE` | `/api/events/:id` | **admin** | Delete (its bookings are removed too) → `204` |
| `POST` | `/api/events/:id/add-seats` | **admin** | `{ seats: 50 }` |
| `POST` | `/api/events/:id/book` | user | `{ tickets: 2 }` → `201` booking |
| `GET` | `/api/bookings/me` | user | The caller's bookings, newest first, with event details |
| `POST` | `/api/bookings/:id/cancel` | owner | Cancel your own booking |

Categories: `concert`, `conference`, `sports`, `theatre`, `comedy`, `festival`, `other`. `from` / `to` accept a date (`2030-05-01`, meaning the whole UTC day) or a full ISO date-time.

<details>
<summary>Example: book and cancel</summary>

```bash
TOKEN=$(curl -s -X POST localhost:4000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@tickets.local","password":"Admin@12345"}' | jq -r .token)

curl -s -X POST localhost:4000/api/events/<eventId>/book \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"tickets":2}'
# → { "id": "…", "tickets": 2, "unitPrice": 1499, "totalPrice": 2998, "status": "confirmed", "bookedAt": "…", "event": { … } }

curl -s -X POST localhost:4000/api/bookings/<bookingId>/cancel -H "Authorization: Bearer $TOKEN"
```
</details>

## Business rules

| Rule | How it is enforced | Response |
| --- | --- | --- |
| Unique event code | Case-insensitive (codes are normalised to upper case) check in `EventService`, plus a `UNIQUE` constraint | `409` "Event code "X" already exists" |
| Ticket count is a whole number ≥ 1 | Zod schema; seats are untouched | `400` "Tickets must be a whole number of at least 1" |
| Tickets ≤ seats available | Checked in `BookingService`, backed by a guarded `UPDATE … WHERE seats_available + Δ >= 0` | `422` "Only N seats available" / "This event is sold out" |
| No booking past events | Compared with an injected `Clock` | `422` "This event has already started…" |
| Booking record | user, event, tickets, unit price snapshot, total, `bookedAt`, status | stored in `bookings` |
| Cancel: owner only | `booking.userId === caller` (admins included) | `403` |
| Cancel: before the event starts | `Clock` check | `422` |
| Cancel only once | status check | `409` "already cancelled" |
| Cancelling returns seats | Same transaction as the status change | — |

Every booking and cancellation runs in a single `BEGIN IMMEDIATE` transaction, so the seat count and the booking table can never disagree.

## Testing & test report

**➡ [docs/TEST_REPORT.md](docs/TEST_REPORT.md)**: 156 tests, all passing. Backend coverage is 98 % statements and 95 % branches; frontend coverage is 90 % statements and 85 % branches.

```bash
cd backend  && npm test               # or: npm run test:coverage
cd frontend && npm test
```

The backend was built **red → green → refactor**: each feature started as a failing-test commit (`test: …`), followed by the implementation (`feat: …`) and, where useful, a behaviour-preserving `refactor:`. `git log --oneline` shows the sequence.

## CI/CD

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs on every push and pull request:

1. **Backend**: `npm ci` → ESLint → `tsc` → Vitest with enforced coverage thresholds and JUnit output → build
2. **Frontend**: `npm ci` → ESLint → `tsc` → Vitest → production build
3. **Docker**: once both pass, builds both images, starts the stack with `docker compose up --wait` (health-checked), then smoke-tests it through nginx: `/healthz`, `/api/health`, admin login, seeded events and the SPA shell

Test and coverage reports are uploaded as build artifacts. Dependabot proposes grouped minor/patch updates weekly.

## Design decisions

- **SQLite via `node:sqlite`**: a real, file-backed database (not in-memory) with zero native dependencies, so `npm install` works everywhere and the Docker image stays small. The repository interfaces mean moving to PostgreSQL would only need new adapters.
- **Money as integer cents** avoids floating-point rounding (`0.1 + 0.2`). The API exposes major units.
- **Price snapshot on bookings**, so later price changes never alter what a customer paid.
- **Role re-read from the database on every request**, so demoting or deleting a user takes effect immediately rather than when their JWT expires.
- **422 vs 400**: malformed input is `400`; a well-formed request that breaks a business rule (sold out, already started) is `422`; state conflicts (duplicate code, double cancel) are `409`.
- **Injected `Clock`**: time-dependent rules are tested deterministically with a `FixedClock`.
- **Same-origin API** (Vite proxy in development, nginx in Docker): no CORS in the browser and no API URL baked into the image.
- **Deleting an event removes its bookings** (`ON DELETE CASCADE`). A production system would more likely soft-delete or block deletion when there are confirmed bookings; for this kata the admin's intent to delete was taken literally.

## My AI Usage

### Tools used

- **Claude Code** (Anthropic's agentic coding CLI, running the Claude Opus 5.5 model) was used for the whole project, from reading the brief to the final README.

Every AI-assisted commit carries a `Co-authored-by: Claude (AI assistant) …` trailer, and the complete, unedited chat history is in [`prompts/`](prompts/).

### How it was used

- **Requirements to plan:** Claude read the assessment PDF and proposed a stack and plan. I chose Express + TypeScript + SQLite and asked for the project to be set up as a DevOps engineer would (Docker, CI, quality gates).
- **Test-first development:** for each backend feature (auth, events CRUD, search, bookings, cancellation) Claude wrote the failing tests first. These were committed as `test:`, and the implementation followed as `feat:` once they passed. Claude also proposed the refactor to a guarded atomic seat update.
- **Implementation:** Claude generated the layered backend (services, repositories, Zod schemas, middleware), the React/Tailwind frontend and its tests.
- **DevOps:** Dockerfiles, docker-compose, the nginx config, the GitHub Actions pipeline and Dependabot config were written by Claude. Claude also checked the CI results on GitHub.
- **Verification:** Claude ran the test suites, type-checks, lint and production builds after every step. It also smoke-tested the built server and drove a headless browser through the real app to take the screenshots above.
- **Environment setup:** Claude installed Node.js and Git and configured the repository. Repository creation and the GitHub sign-in were done by hand.

### Reflection

> _To be written by the author in their own words: how AI changed the workflow, what worked well, what needed correcting, and what you would do differently._
