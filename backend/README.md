# Excessment backend

Express 5 + TypeScript API with PostgreSQL (Drizzle ORM), JWT auth, rate
limiting, Helmet, CORS, and Pino logging.

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Setup

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL, JWT_SECRET, and Brevo credentials
```

Create the database, then apply the schema and seed the demo accounts:

```bash
npm run db:migrate    # apply migrations to the database
npm run db:seed       # create demo student, tutor, and admin accounts
```

If your database does not have a `public` schema yet (some hosted Neon
projects), create it once before migrating:

```sql
CREATE SCHEMA IF NOT EXISTS public;
```

## Development

```bash
npm run dev
```

Nodemon watches the TypeScript sources and restarts through `tsx`.

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server with nodemon |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm run typecheck` | Type-check without emitting |
| `npm run db:generate` | Generate Drizzle migrations from `db/schema.ts` |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run db:push` | Push the schema directly (development) |
| `npm run db:seed` | Create demo accounts, classes, subjects, and a sample draft test |
| `npm run db:studio` | Open Drizzle Studio |

## Demo accounts

`npm run db:seed` is idempotent and creates these accounts with the password
`DemoPass123!`:

| Role | Name | Email |
| --- | --- | --- |
| Student | Tunde Adeyemi | `adeyemi@cyphersment.edu` |
| Tutor | Mrs. Chidinma Okafor | `okafor@cyphersment.edu` |
| Administrator | Mr. Ibrahim Danjuma | `danjuma@cyphersment.edu` |

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Service metadata |
| `GET` | `/health` | Liveness probe |
| `GET` | `/health/db` | Database connectivity check |
| `POST` | `/api/auth/register` | Create a student account and receive a JWT |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `POST` | `/api/auth/forgot-password` | Request a password reset link |
| `POST` | `/api/auth/reset-password` | Set a new password with a reset token |
| `GET` | `/api/auth/me` | Current user (requires `Authorization: Bearer <token>`) |
| `GET` | `/api/subjects` | List subjects (authenticated) |
| `GET` | `/api/classes` | List classes (authenticated) |
| `GET` | `/api/tutor/design/tests` | List the tutor's question bank entries (optional filters) |
| `POST` | `/api/tutor/design/tests` | Create a question bank entry |
| `GET` | `/api/tutor/design/tests/:testId` | Get a question bank entry with passages and questions |
| `PATCH` | `/api/tutor/design/tests/:testId` | Update question bank entry metadata |
| `DELETE` | `/api/tutor/design/tests/:testId` | Delete a question bank entry (existing class tests stay intact) |
| `PUT` | `/api/tutor/design/tests/:testId/questions` | Replace objective/theory questions |
| `PUT` | `/api/tutor/design/tests/:testId/passages` | Replace passages |
| `POST` | `/api/tutor/design/tests/:testId/import` | Import objective questions from CSV |
| `POST` | `/api/tutor/design/tests/:testId/submit` | Create an independent class test snapshot pending approval |
| `POST` | `/api/tutor/design/tests/:testId/duplicate` | Duplicate a question bank entry and its questions |
| `GET` | `/api/tutor/tests` | List class tests (filters: `classId`, `term`, `subjectId`, `status`, `type`) |
| `GET` | `/api/tutor/tests/:testId` | Get a class test with questions |
| `PATCH` | `/api/tutor/tests/:testId` | Update draft class test metadata |
| `DELETE` | `/api/tutor/tests/:testId` | Delete a class test in any status (Design bank entry stays intact) |
| `POST` | `/api/tutor/tests/:testId/submit` | Submit a draft class test for approval |
| `POST` | `/api/tutor/tests/:testId/duplicate` | Duplicate a class test into a new independent draft class test |
| `PUT` | `/api/tutor/tests/:testId/questions` | Replace questions on a draft class test |
| `PUT` | `/api/tutor/tests/:testId/passages` | Replace passages on a draft class test |
| `PATCH` | `/api/tutor/tests/:testId/settings` | Update schedule, timing, instructions, and settings |
| `POST` | `/api/tutor/tests/:testId/assign` | Assign an approved test to its class |
| `POST` | `/api/admin/tests/:testId/approve` | Approve a class test pending approval (admin) |
| `POST` | `/api/admin/tests/:testId/reject` | Return a class test to draft (admin) |

Self-registration always creates a `student` account. Staff accounts are
provisioned separately (for example via `db:seed` or a future admin endpoint).

### Tutor test workflow

- Tutors only see and modify tests they created; admins can read and manage any
  test but only admins can approve or reject.
- Design tests are reusable question bank entries (`kind = design`). They stay
  editable regardless of class-test status and are never locked by the approval
  lifecycle.
- Submitting a design test (`POST /design/tests/:id/submit`) validates that it
  has at least one question and creates an independent class test snapshot
  (`kind = class`, `sourceDesignTestId = <design id>`, `status = pending_approval`)
  with its own code, questions, settings, and lifecycle. Later edits to the
  design entry do not change existing class tests, and deleting the design entry
  leaves class tests intact.
- Class tests are listed from `/api/tutor/tests` by class, term, and subject.
  Only draft class tests can be edited, submitted, or deleted. Save questions in
  bulk with `PUT /tests/:id/questions` (objective `standard`/`gap`/`rich` modes
  plus nested theory questions), or use `PUT /tests/:id/passages` for English
  passages. Rejected class tests return to `draft` and remain on the Tests page.
- Design question saves use `PUT /design/tests/:id/questions` and
  `PUT /design/tests/:id/passages` without draft/status restrictions.
- CSV import (`POST /design/tests/:id/import`) accepts `text/csv` (or JSON
  `{ "csv": "..." }`) with columns `prompt,correct,option2,option3,option4` (or
  `prompt,image,correct,option2,option3,option4` when attaching image URLs) and
  an optional header row. Rows are validated individually; results report
  `imported`, `errors`, and the updated `test`.
- An admin approves a class test (`approved`), then a tutor assigns it
  (`POST /tests/:id/assign`) with an availability window, moving it to
  `ongoing` once the window has started.
- `PATCH /tests/:id/settings` merges a partial `settings` object (animate,
  autosave, clockBehavior, gradeSaving, gradeThreshold, allowRetries,
  resultsVisibility, navigation, canChangeAnswers, progressDisplay, level,
  order, useAsDefault) and validates `expiresAt > assignedAt`.

### Example requests

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"adeyemi@cyphersment.edu","password":"DemoPass123!"}'

curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer <token>"

curl -X POST http://localhost:4000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"adeyemi@cyphersment.edu"}'

curl -X POST http://localhost:4000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"<reset-token>","password":"NewPassword1!"}'
```

## Password reset flow

- `POST /api/auth/forgot-password` accepts `{ "email": "..." }`. It always
  responds with the same generic message so the endpoint does not reveal
  whether an account exists.
- When the account exists, a random 32-byte token is generated. Only its SHA-256
  hash is stored in `password_reset_tokens`; the raw token never touches the
  database and is never logged.
- Tokens expire after 30 minutes, only the newest token per account is active,
  and a token is deleted atomically when it is used.
- The reset link is built from `CLIENT_ORIGIN`:
  `${CLIENT_ORIGIN}/auth/reset-password?token=...`.
- If Brevo is configured, the link is sent through the Brevo transactional
  email API (`POST /v3/smtp/email`). If delivery fails, the backend logs the
  provider error, deletes the unusable token, and still returns the generic
  success response.
- In development only, if Brevo credentials are not configured, the response
  includes `resetUrl: "/auth/reset-password?token=..."` so the flow can be
  tested with the client's "Development email preview". Production refuses to
  start without Brevo credentials and never returns the token in API responses.
- A successful reset updates the password hash and `password_changed_at`. Any
  JWT issued before that moment is rejected by `requireAuth`, so existing
  sessions are signed out.
- New passwords must be at least 8 characters and include uppercase, lowercase,
  a number, and a special character.

## Password reset email delivery (Brevo)

Brevo is used exclusively as the transactional sender for password-reset emails.
The backend builds the email content directly (HTML + plain text), so no Brevo
marketing contacts, lists, campaigns, or templates are required.

Set these backend environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `BREVO_API_KEY` | Production / to send email | Brevo API key sent in the `api-key` header |
| `BREVO_SENDER_EMAIL` | Production / to send email | Verified sender email address in Brevo |
| `BREVO_SENDER_NAME` | No | Sender display name; defaults to `Excessment` |
| `BREVO_API_BASE_URL` | No | Overrides the Brevo API base URL; defaults to `https://api.brevo.com/v3` |

`BREVO_API_KEY` and `BREVO_SENDER_EMAIL` must be set together. Leave both unset
in local development to keep the dev reset-link preview.

In the Brevo dashboard:

1. Verify your sending domain or sender email under **Senders, Domains &
   Dedicated IPs**.
2. Create an API key under **SMTP & API → API Keys** and put it in
   `BREVO_API_KEY`.
3. Put the verified sender address in `BREVO_SENDER_EMAIL`.

The backend sends a request to `POST https://api.brevo.com/v3/smtp/email` with:

```json
{
  "sender": {
    "email": "<BREVO_SENDER_EMAIL>",
    "name": "<BREVO_SENDER_NAME>"
  },
  "to": [{ "email": "user@example.com" }],
  "subject": "Reset your Excessment password",
  "htmlContent": "<p>...absolute reset link...</p>",
  "textContent": "...absolute reset link...",
  "tags": ["password-reset"]
}
```

The email contains the absolute link
`${CLIENT_ORIGIN}/auth/reset-password?token=...` and states that it expires in
30 minutes and can only be used once. Requests time out after 10 seconds.
Provider error details are logged server-side without the API key or reset
token.

## Structure

```
backend/
├── app.ts                  # Express app and middleware wiring
├── server.ts               # HTTP server, graceful shutdown
├── config/                 # Environment and logger setup
├── db/                     # Drizzle client, schema, and seed script
├── drizzle/                # Generated SQL migrations
├── integrations/           # External services (Brevo password-reset email)
├── middleware/             # Auth, RBAC, rate limiting, error handling
├── modules/auth/           # Routes, controller, service, repository
├── modules/reference/      # Subjects and classes
├── modules/tests/          # Test design, questions, settings, assignment, approval
├── types/                  # Express type augmentation
└── utils/                  # Errors, async wrapper, password hashing, validation
```

## Security notes

- Passwords are hashed with Node's built-in `scrypt`; no extra dependency.
- JWTs are signed with `JWT_SECRET` and expire after `JWT_EXPIRES_AT`
  (default `7d`).
- Rate limits per IP: 300 requests/15 min globally, 20/15 min on login and
  registration, 10/15 min on password reset endpoints.
- In development, `JWT_SECRET` falls back to an insecure value with a warning.
  In production the server refuses to start without a real secret.
- In production, the server also refuses to start without `BREVO_API_KEY` and
  `BREVO_SENDER_EMAIL`.
- Brevo credentials stay server-side in environment variables; the Brevo API
  key is never exposed to the client or logged.
- Password-reset tokens are random, single-use, expire after 30 minutes, and
  only their SHA-256 hashes are stored in the database.
- The client origin defaults to `http://localhost:3000` and can be changed with
  `CLIENT_ORIGIN`.
- Request logs redact `Authorization`, `Cookie`, and `Set-Cookie` headers.

## Troubleshooting

- If `db:migrate` fails with a missing schema error, ensure the `public` schema
  exists (`CREATE SCHEMA IF NOT EXISTS public;`) and run the migration again.
- If the server logs `JWT_SECRET is not set`, add a long random value to
  `.env` and restart the dev server.
- If Brevo returns `401`, check that `BREVO_API_KEY` is a current Brevo API key
  and has no extra text.
- If Brevo returns `400`, confirm `BREVO_SENDER_EMAIL` is a verified sender or
  belongs to a verified domain in Brevo, and that the email address is valid.
- If only one Brevo variable is set, startup fails with a message requiring both
  `BREVO_API_KEY` and `BREVO_SENDER_EMAIL`.
