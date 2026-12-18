import type { Metadata } from "next";
import { ResetPasswordCard } from "./_components/reset-password-card";

export const metadata: Metadata = {
  title: "Reset password",
};

type ResetPasswordPageProps = {
  /** The reset endpoint redirects here with ?error=... for invalid links. */
  searchParams: Promise<{
    error?: string | string[] | undefined;
    token?: string | string[] | undefined;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { error, token } = await searchParams;
  const resetToken = Array.isArray(token) ? token[0] : token;

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-lg bg-slate-canvas px-md py-xl lg:px-xl">
      <ResetPasswordCard
        token={resetToken}
        linkError={Boolean(error) || !resetToken}
      />
    </main>
  );
}
