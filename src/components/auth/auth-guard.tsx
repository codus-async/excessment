"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppLoadingScreen } from "@/components/app-loading-screen";
import {
  authService,
  getRoleHomePath,
  type AuthRole,
} from "@/lib/auth/auth-service";

export function AuthGuard({
  role,
  children,
}: {
  role: AuthRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "authorized" | "error">(
    "checking",
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const session = await authService.getSession();
        if (!active) return;

        if (!session) {
          router.replace("/auth/login");
          return;
        }

        if (session.user.role !== role) {
          router.replace(getRoleHomePath(session.user.role));
          return;
        }

        setStatus("authorized");
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to verify your demo session.",
        );
        setStatus("error");
      }
    }

    void checkSession();
    return () => {
      active = false;
    };
  }, [role, router]);

  if (status === "checking") return <AppLoadingScreen />;
  if (status === "authorized") return children;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-canvas px-md py-xl">
      <section
        role="alert"
        className="flex max-w-lg flex-col gap-md rounded-lg border border-slate-border bg-surface p-xl text-center shadow-elevation-1"
      >
        <h1 className="font-ui text-portal-title text-slate-900">
          Couldn&apos;t verify your session
        </h1>
        <p className="font-sans text-small text-slate-600">{errorMessage}</p>
        <Link
          href="/auth/login"
          className="font-sans text-caption-strong text-academic-navy hover:text-slate-900"
        >
          Return to sign in
        </Link>
      </section>
    </main>
  );
}
