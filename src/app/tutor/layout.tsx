import type { ReactNode } from "react";
import { TutorWorkspaceProvider } from "./_components/tutor-workspace-context";
import { TutorWorkspaceShell } from "./_components/tutor-workspace-shell";

export default function TutorLayout({ children }: { children: ReactNode }) {
  return (
    <TutorWorkspaceProvider>
      <TutorWorkspaceShell>{children}</TutorWorkspaceShell>
    </TutorWorkspaceProvider>
  );
}
