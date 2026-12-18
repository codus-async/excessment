import type { Metadata } from "next";
import { ForgotPasswordCard } from "./_components/forgot-password-card";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-lg bg-slate-canvas px-md py-xl lg:px-xl">
      <ForgotPasswordCard />
    </main>
  );
}
