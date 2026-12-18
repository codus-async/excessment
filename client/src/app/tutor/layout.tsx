import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { TutorWorkspaceProvider } from "./_components/tutor-workspace-context";
import { TutorWorkspaceShell } from "./_components/tutor-workspace-shell";

export default function TutorLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role="tutor">
      <TutorWorkspaceProvider>
        <TutorWorkspaceShell>{children}</TutorWorkspaceShell>
      </TutorWorkspaceProvider>
    </AuthGuard>
  );
}
