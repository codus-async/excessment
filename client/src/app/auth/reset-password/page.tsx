import type { Metadata } from "next";
import { ResetPasswordCard } from "./_components/reset-password-card";

export const metadata: Metadata = {
  title: "Reset password",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  const linkError = typeof params.error === "string" || !token;

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-lg bg-slate-canvas px-md py-xl lg:px-xl">
      <ResetPasswordCard token={token} linkError={linkError} />
    </main>
  );
}
