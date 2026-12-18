import type { ReactNode } from "react";

/** Elevated access card shared by the login and password-reset screens. */
export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <article className="flex w-full max-w-[440px] flex-col gap-xl rounded-md border border-slate-border/70 bg-surface p-xl shadow-elevation-3 lg:p-card-pad">
      {children}
    </article>
  );
}
