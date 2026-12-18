"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth-card";
import { authService } from "@/lib/auth/auth-service";
import {
  authFieldClassName,
  authSubmitButtonClassName,
} from "@/components/auth-styles";
import { Logo } from "@/components/logo";
import { SpinnerIcon } from "@/components/spinner-icon";
import { useToast } from "@/components/toast";

type ForgotPasswordValues = {
  identifier: string;
};

export function ForgotPasswordCard() {
  const [resetLink, setResetLink] = useState<string | null>(null);
  const {
    error: showError,
    success: showSuccess,
    dismiss,
  } = useToast();
  const errorToastId = useRef<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    defaultValues: { identifier: "" },
  });

  const identifierInvalid = Boolean(errors.identifier || errors.root);
  const errorMessage = errors.identifier?.message ?? errors.root?.message;

  useEffect(() => {
    if (!errorMessage) return;

    const id = showError(errorMessage, {
      id: "forgot-password-error",
      duration: 0,
      onClose: () => {
        if (errorToastId.current === id) {
          errorToastId.current = null;
          clearErrors();
        }
      },
    });
    errorToastId.current = id;

    return () => {
      dismiss(id);
    };
  }, [errorMessage, showError, dismiss, clearErrors]);

  const onSubmit = handleSubmit(async ({ identifier }) => {
    clearErrors("root");
    setResetLink(null);

    try {
      const result = await authService.requestPasswordReset(identifier.trim());
      setResetLink(result.resetUrl ?? null);
      showSuccess(
        <>
          If an account matches{" "}
          <span className="font-medium break-all">{identifier.trim()}</span>, a
          password reset link is on its way. The link expires in 30 minutes.
        </>,
        { title: "Check your email" },
      );
    } catch (error) {
      setError("root", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Unable to request a reset link. Please try again.",
      });
    }
  });

  return (
    <AuthCard>
      <header className="flex flex-col gap-md">
        <Logo />

        <div className="flex flex-col gap-xxs">
          <h1 className="font-ui text-portal-title text-balance text-slate-900">
            Reset your password
          </h1>
          <p className="font-sans text-small text-pretty text-slate-500">
            Enter the email linked to your account and we&apos;ll send you a
            link to reset your password.
          </p>
        </div>
      </header>

      <form
        className="flex flex-col gap-lg"
        noValidate
        aria-busy={isSubmitting}
        onChange={() => {
          if (errors.identifier || errors.root) clearErrors();
        }}
        onSubmit={onSubmit}
      >
        <div className="flex flex-col gap-xs">
          <label
            htmlFor="identifier"
            className="font-sans text-caption-strong text-slate-900"
          >
            Email
          </label>
          <input
            id="identifier"
            type="text"
            autoComplete="username"
            placeholder="e.g.,name@school.edu"
            aria-invalid={identifierInvalid}
            disabled={isSubmitting}
            className={`${authFieldClassName} ${
              identifierInvalid
                ? "border-status-error"
                : "border-slate-border"
            } tabular-nums disabled:cursor-not-allowed disabled:bg-slate-canvas disabled:opacity-60`}
            {...register("identifier", {
              required: "Enter your email.",
            })}
          />
        </div>

        <div className="flex flex-col gap-lg">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`${authSubmitButtonClassName} ${
              isSubmitting
                ? "bg-slate-600"
                : "bg-academic-navy hover:bg-slate-900"
            }`}
          >
            {isSubmitting ? <SpinnerIcon /> : null}
            <span className="font-sans text-button">
              {isSubmitting ? "Sending reset link..." : "Send Reset Link"}
            </span>
          </button>

          <div className="flex justify-center">
            <Link
              href="/auth/login"
              className="font-sans text-chip text-academic-navy transition-colors ease-state hover:text-slate-900"
            >
              Back to sign in
            </Link>
          </div>
        </div>

        {resetLink ? (
          <p className="font-sans text-small text-slate-600" role="status">
            Mock email:{" "}
            <Link
              href={resetLink}
              className="font-sans text-caption-strong text-academic-navy underline hover:text-slate-900"
            >
              Open password reset link
            </Link>
          </p>
        ) : null}
      </form>
    </AuthCard>
  );
}
