import type { ReactNode } from "react";

export default function ExaminationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-canvas">
      {children}
    </div>
  );
}
