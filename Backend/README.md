# Modon Award: backend (Express 5 + MongoDB Atlas)

Registration, staff sign-in, dashboard and gate APIs (see [PLAN.md](PLAN.md)). Email sending is not built.

## API

| Method and path | Does |
|---|---|
| `GET /api/categories/:category/replies/:ref` | The staff reply for a reference code, only in its own category (public fields, status, decline reason, decision date) |
| `GET /api/health` | Server and database state |
| `POST /api/registrations` | Body `{ category, values }`. 201 saved, 400 invalid, 409 email already registered in that category, 429 too many |
| `GET /api/registrations/:ref` | Public fields only: reference, category, name, session, status, decline reason |
| `POST /api/auth/login` | Body `{ email, password }`; sets the staff session cookie (8 hours) |
| `GET /api/auth/me` | The signed-in account, or 401 |
| `POST /api/auth/logout` | Ends the session |

Staff only (session cookie):

| Method and path | Role | Does |
|---|---|---|
| `GET /api/admin/stats` | admin | Totals, per category, latest pending requests |
| `GET /api/admin/registrations?category&status&q&page&limit` | admin | Paged list with status counts |
| `GET /api/admin/registrations/:ref` | admin | One request with all its fields |
| `POST /api/admin/registrations/:ref/approve` | admin | Approve (from pending or rejected) and queue the email |
| `POST /api/admin/registrations/:ref/decline` | admin | Body `{ reason }`; not allowed after check-in |
| `POST /api/admin/registrations/:ref/resend` | admin | Queue the current decision's email again |
| `GET /api/admin/emails?page` | admin | Email log with send state |
| `GET /api/admin/attendance?category&q` | admin | Everyone checked in |
| `POST /api/admin/attendance/export` | admin | Records an Excel download in the audit log |
| `GET /api/gate/:ref` | admin, reception | Visitor details for the door |
| `POST /api/gate/:ref/check-in` | admin, reception | `{ result: "ok" \| "already" \| "invalid" }` |

Layout: `routes/` (addresses and access rules), `controllers/` (requests and answers), `services/`
(rules and database work), `models/` (MongoDB collections). Emails are queued with state `queued`;
nothing sends them yet.


Rate limits are per client address. Behind the Next.js rewrite visitors share one address, so
they are generous; set up the real client address (`TRUST_PROXY`) before launch.

## Atlas setup (done once, in your own Atlas account)

1. Create a cluster (the free tier is enough for development).
2. **Database Access:** add a database user with read and write access to the `modon_award` database.
3. **Network Access:** add this computer's current IP address. Avoid "allow access from anywhere".
4. **Connect > Drivers:** copy the connection string into `.env` as `MONGODB_URI`, with the
   password filled in and `/modon_award` before the `?`.

`.env` holds secrets: never commit or share it.

## Commands

Create or reset the dashboard account (set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` first):

    npm run user:admin

Install libraries:

    npm install

Check the connection and create the indexes:

    npm run db:setup

Start the API on http://127.0.0.1:4000 (health check: `/api/health`):

    npm run dev

Tests and type check:

    npm test
    npm run typecheck

Database tests (use the separate `modon_award_test` database on the same cluster):

    npm run test:db

Production:

    npm run build
    npm run db:setup
    npm start
