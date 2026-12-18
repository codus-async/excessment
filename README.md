This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Mock authentication

The sign-in, password reset, and role guards use a browser-persisted mock
adapter in `src/lib/auth`. Sign in with any of these identifiers and the shared
demo password `DemoPass123!`:

| Role | Institutional ID |
| --- | --- |
| Student | `STU-2026-042` |
| Tutor | `TUT-014` |
| Administrator | `ADMIN-001` |

Email addresses shown in the app can also be used. The forgot-password screen
provides a mock reset link for recognized demo accounts. Sessions and updated
passwords are stored in browser `localStorage`; this is for local demonstration
only and does not provide production-grade authentication or authorization.

The UI depends on the `AuthService` contract exported from
`src/lib/auth/auth-service.ts`. Replace its mock implementation with a real API
adapter when the backend is available. Production sessions should be managed
server-side with secure cookies, and authorization must be enforced at the
server/data-access layer rather than relying on these client-side route guards.
