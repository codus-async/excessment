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

## Demo authentication

The sign-in, password reset, and role guards use a browser-persisted mock
adapter in `src/lib/auth`. Sign in with any of these institutional IDs and the
shared demo password `DemoPass123!`:

| Role | Institutional ID |
| --- | --- |
| Student | `STU-2026-042` |
| Tutor | `TUT-014` |
| Administrator | `ADMIN-001` |

The email addresses shown in the app can also be used. The forgot-password
screen provides a mock reset link for recognized demo accounts. Sessions and
updated passwords are saved in browser `localStorage` for demonstration only.

## Authentication integration

The UI uses the `AuthService` contract exported from
`src/lib/auth/auth-service.ts`; the current implementation is in
`src/lib/auth/mock-auth-service.ts`. Replace the mock adapter with a real API
adapter when the backend is available.

The mock sessions and client-side role guards are not production security.
Production authentication should use server-managed sessions, such as secure
cookies, and enforce authorization at the server or data-access layer.

## Examination API

The student assessment lobby and exam runner use typed requests from
`src/lib/examination/examination-service.ts`. The current mock API is implemented
by the Route Handlers in `src/app/api/examinations`; it supports starting or
resuming an attempt, restoring saved answers and flags, and submitting for a
server-calculated receipt. The demo attempt is `phy-week-3` (Physics, 30
minutes). Question answers are stored and scored on the server and are not
included in the attempt response.

The mock Route Handlers identify the demo student using the
`X-Demo-Student-Id: STU-2026-042` request header. This header is forgeable and
is only a local integration placeholder, not authentication or client-side
test security. Attempt state is held in an in-memory server map, so it is lost
when the server restarts and is not shared across instances. For production,
replace this identity check with server-verified sessions, persist attempts in
a database, and enforce ownership, deadlines, and submission rules on the
server. Browser-side warnings and UI restrictions are deterrents, not
tamper-proof controls.
