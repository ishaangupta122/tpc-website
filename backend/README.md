# TPC Website: Backend API

The API behind the college website and its admin panel. NestJS 11, MongoDB
(Mongoose 8), uploads stored on the server's disk.

- **Reading is public**: the website needs no login.
- **Every change needs the admin's token** (one admin account, created from `.env`).

## Setup

Requires Node.js 20 or newer and a MongoDB database.

```bash
npm install
cp .env.sample .env      # then fill it in: every variable is explained there
npm run start:dev        # http://localhost:3000, restarts on changes
```

There is one admin account. It is created from `ADMIN_EMAIL` and
`ADMIN_PASSWORD` on the first start, when the database has no user yet; after
that these settings are ignored (changing them neither edits the account nor
adds a second one), so `ADMIN_PASSWORD` can be removed from `.env`. To replace
the account, e.g. after a forgotten password, delete it from the `users`
collection, set the two values and restart.

## Mock mode (sample data)

Set `MOCK_DATA=true` in `.env` and start the API as usual. It then ignores
`MONGO_URI` and runs on a temporary in-memory database filled with sample
content (`src/mock/mock-data.ts`): events, faculty, notices, PDFs, pictures and
the rest. The admin panel and the website need no change: they just call the
API. Edits work normally and are reset on every restart.

Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, or
`admin@tpc.ac.in` / `mock-admin-123` if those are empty. Development only: it is
refused when `NODE_ENV=production`. The first run downloads a MongoDB binary.

## Scripts

| Command                                   | What it does                                                   |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run start:dev`                       | Run with auto-restart                                          |
| `npm run build` then `npm run start:prod` | Production build and run (`dist/main.js`)                      |
| `npm test`                                | Unit tests                                                     |
| `npm run test:e2e`                        | API tests: the whole app against a temporary in-memory MongoDB |
| `npm run lint` / `npm run format`         | ESLint / Prettier                                              |

The API tests never read `.env` and refuse any database that is not local,
so they cannot touch real data. The first run downloads a MongoDB binary.

## Deploying on a VPS

1. `npm ci && npm run build`
2. In `.env`: `NODE_ENV=production`, `BASE_URL` (public API address),
   and `CORS_ORIGINS` (website and admin addresses).
   Deploy updates with `git pull`: uploads live in `backend/uploads/`, which git
   ignores, so they are kept.
3. Keep it running with pm2: `pm2 start dist/main.js --name tpc-api`.
4. nginx: proxy the API to the port, and set `client_max_body_size 20m`
   (PDFs can be up to 20 MB).
5. Back up the database (`mongodump`) and `backend/uploads/` together.

## Code layout

```
src/
  main.ts, app.module.ts   start-up, global validation, errors and auth
  core/                    shared code, one file per topic
    env.ts                 environment checks and settings
    base.services.ts       CrudService and SingleRecordService
    request.dto.ts         reorder / paging DTOs, shared types
    exception.filter.ts    turns errors into responses
    uploads.ts             upload folders, file naming and cleanup
    dates.ts, blocks.ts    date handling, page-builder blocks
  mock/                    sample data for MOCK_DATA=true (development only)
  features/<feature>/      every feature has the same four files:
    <x>.model.ts           what is stored (schema) and accepted (DTOs)
    <x>s.service.ts        the logic
    <x>s.controller.ts     the routes
    <x>s.module.ts         the wiring
test/                      API tests (one file per area) and helpers
```

A few features have one extra file of their own: `auth` (guard, admin
seeding), `documents` (section check) and `faculty` (profile table rows).
`media`, `dashboard` and `system` (`/health`) have routes only, no model.

Most features extend `CrudService` (`src/core/base.services.ts`), which
gives list / get / create / update / delete / reorder with file cleanup.
Principal and contact are single records (`SingleRecordService`).

## Behaviour shared by every route

- **Validation**: each body, query and param is checked against its DTO;
  undeclared fields are dropped. Errors list every problem at once (400).
- **Errors**: an unknown or malformed id is 404, a duplicate unique value
  (placement year) is 409.
- **Uploads**: images (jpg, png, up to 5 MB) and PDFs (up to 20 MB) are saved
  as `<uuid>.<type>` under `backend/uploads/` and served at `/uploads/...`. A
  replaced or deleted record's file is removed; a failed request leaves no file.
- **Lists** follow the admin's order (`order` field); new items go on top.
  `?page=1&limit=20` returns `{ items, total, page, limit, pages }`; without
  `page` the whole list is returned.
- **Dates** are stored as dates and returned as `"15 Oct 2026"` plus an
  ISO `dateIso` / `joinedDateIso` for the admin's date pickers.

## Routes

`🔒` = needs the admin token. Every list resource also has
`PUT /<resource>/reorder` 🔒 with `{ ids: [...] }`.

| Resource        | Routes                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Auth            | `POST /auth/login`, `GET /auth/me` 🔒                                                                                           |
| Events          | `GET /events`, `GET /events/:id`, `POST` 🔒, `PUT /:id` 🔒, `DELETE /:id` 🔒 (multipart, photo in `image`)                      |
| Achievements    | same as events, at `/achievements`                                                                                              |
| Success stories | same, at `/success-stories`                                                                                                     |
| Gallery         | same, at `/gallery`                                                                                                             |
| Faculty         | same, at `/faculty`                                                                                                             |
| Notices         | same, at `/notices` (PDF in `file`)                                                                                             |
| Documents       | `GET /documents/sections`, then the same per section at `/documents/:section`                                                   |
| Committee       | same as above, JSON, at `/committee`                                                                                            |
| AICTE courses   | `GET`, `POST` 🔒, `PUT /:id` 🔒, `DELETE /:id` 🔒 at `/aicte-courses`                                                           |
| Placements      | `GET /placements`, `POST` 🔒 (creates a year or merges its rows), `DELETE /:id` 🔒, `PUT` / `DELETE /:id/departments/:rowId` 🔒 |
| Principal       | `GET /principal`, `PUT` 🔒 (name, message, photo in `image`)                                                                    |
| Contact         | `GET /contact`, `PUT` 🔒                                                                                                        |
| Departments     | `GET /departments`, `PUT /departments/:key` 🔒                                                                                  |
| Media           | `POST /media/image` 🔒, `POST /media/pdf` 🔒: returns the URL to put in content                                                 |
| Dashboard       | `GET /dashboard` 🔒 (counts, notice reminders, recent changes), `GET /stats` (counts)                                           |
| System          | `GET /health` (503 when the database is down)                                                                                   |
