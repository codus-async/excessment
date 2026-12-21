import { LogoLoadingIndicator } from "@/components/logo-loading-indicator";

export function AppLoadingScreen() {
  return (
    <main className="fixed inset-0 z-[100] flex min-h-screen w-full items-center justify-center bg-slate-canvas p-xl font-body text-ink antialiased">
      <LogoLoadingIndicator />
    </main>
  );
}
