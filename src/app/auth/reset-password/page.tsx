import type { Metadata } from "next";
import { ResetPasswordCard } from "./_components/reset-password-card";

export const metadata: Metadata = {
  title: "Reset password",
};

type ResetPasswordPageProps = {
  /** The reset endpoint redirects here with ?error=... for invalid links. */
  searchParams: Promise<{ error?: string | string[] | undefined }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-lg bg-slate-canvas px-md py-xl lg:px-xl">
      <ResetPasswordCard linkError={Boolean(error)} />
    </main>
  );
}
