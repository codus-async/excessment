import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function ExaminationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard role="student">
      <div className="flex h-dvh flex-col overflow-hidden bg-slate-canvas">
        {children}
      </div>
    </AuthGuard>
  );
}
