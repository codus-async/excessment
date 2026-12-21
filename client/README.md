# Excessment

Excessment is an examination management system prototype with role-based
workspaces for students, tutors, and administrators. It is built with Next.js,
React, and TypeScript.

## Getting started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects
to the sign-in page.

Useful project scripts:

```bash
npm run lint
npm run build
npm run start
```

## Workspaces

- **Student:** assessment lobby and results
- **Tutor:** overview, test management, question design, and grades
- **Administrator:** overview, users, configurations, results, and audits

## Backend authentication

The UI uses the `AuthService` contract from `src/lib/auth/auth-service.ts` and
calls the backend auth endpoints from `src/lib/auth/api-auth-service.ts`. Set
`NEXT_PUBLIC_API_URL` to the backend API base URL (see `.env.example`; defaults
to `http://localhost:4000/api`) before building the client. The backend must be
running and migrated/seeded.

Seeded demo accounts (all use the password `DemoPass123!`):

| Role | Name | Email |
| --- | --- | --- |
| Student | Tunde Adeyemi | `adeyemi@cyphersment.edu` |
| Tutor | Mrs. Chidinma Okafor | `okafor@cyphersment.edu` |
| Administrator | Mr. Ibrahim Danjuma | `danjuma@cyphersment.edu` |

The sign-in form posts to `POST /api/auth/login`; sessions are verified through
`GET /api/auth/me`. Password reset uses `POST /api/auth/forgot-password` and
`POST /api/auth/reset-password`: reset links expire after 30 minutes, are
single-use, and are stored hashed in the backend. When the backend has Brevo
configured (`BREVO_API_KEY` and `BREVO_SENDER_EMAIL`), the reset link is emailed
through Brevo. In local development without those variables, the backend returns
the reset link and the forgot-password screen shows it under "Development email
preview". Resetting a password also invalidates previously issued JWTs.

The JWT is kept in browser `localStorage` because the current backend returns a
bearer token and does not issue HttpOnly cookies. Client-side role guards are
only a navigation aid; the backend must continue enforcing authorization for
protected data and operations. For stronger browser security, move token
handling to server-managed HttpOnly cookies.

## Tutor test API

Tutor test design and management use the typed service in
`src/lib/tests/test-service.ts` and the backend `/api/tutor/design/tests`
(question bank) and `/api/tutor/tests` (class tests) routes. The Design page is
an independent reusable question bank: editing or deleting a design test never
changes existing class tests, and submitting a design test creates a separate
class-test snapshot with its own approval and assignment lifecycle. The Tests
page lists class tests for the selected class and term, including rejected tests
returned to draft. Draft creation resolves subject and class IDs from the
backend reference endpoints; question bundles, objective CSV imports, settings,
class-test submission, and assignment are sent to the backend. The test
settings screen reads the persisted question bundle and does not expose answer
keys. Question images are uploaded through `POST /api/uploads/images` and stored
under the backend uploads directory.

The backend does not currently provide theory-document import or student
attempt, answer-saving, and submission endpoints. Theory questions must be
entered in the builder, and the student examination flow described below still
uses the mock Route Handlers until those backend endpoints exist.

## Examination API

The student assessment lobby and exam runner use typed requests from
`src/lib/examination/examination-service.ts`. The current mock API is implemented
by the Route Handlers in `src/app/api/examinations`; it supports starting or
resuming an attempt, restoring saved answers and flags, and submitting for a
server-calculated receipt. The demo attempt is `phy-week-3` (Physics, 30
minutes). Question answers are stored and scored on the server and are not
included in the attempt response.

The mock Route Handlers validate the bearer token through the backend
`/api/auth/me` endpoint and only allow student accounts. Attempt state is held
in an in-memory server map, so it is lost when the server restarts and is not
shared across instances. For production, persist attempts in a database and
enforce ownership, deadlines, and submission rules in the examination backend.
Browser-side warnings and UI restrictions are deterrents, not tamper-proof
controls.
