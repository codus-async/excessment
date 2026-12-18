import { Logo } from "@/components/logo";

export function AppLoadingScreen() {
  return (
    <main className="fixed inset-0 z-[100] flex min-h-screen w-full items-center justify-center bg-slate-canvas p-xl font-body text-ink antialiased">
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading Cyphersment"
        className="animate-logo-breathe"
      >
        <Logo showWordmark={false} size={56} />
      </div>
    </main>
  );
}
