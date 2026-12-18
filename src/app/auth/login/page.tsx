import type { Metadata } from "next";
import { LoginFormCard } from "./_components/login-form-card";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-lg bg-slate-canvas px-md py-xl lg:px-xl">
      <LoginFormCard />
    </main>
  );
}
