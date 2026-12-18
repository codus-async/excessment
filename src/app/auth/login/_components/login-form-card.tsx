"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth-card";
import { authService, getRoleHomePath } from "@/lib/auth/auth-service";
import {
  authFieldClassName,
  authSubmitButtonClassName,
} from "@/components/auth-styles";
import { Logo } from "@/components/logo";
import { PasswordVisibilityToggle } from "@/components/password-visibility-toggle";
import { SpinnerIcon } from "@/components/spinner-icon";
import { useToast } from "@/components/toast";

type LoginFormValues = {
  institutionalId: string;
  password: string;
};

export function LoginFormCard() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { error: showError, dismiss } = useToast();
  const errorToastId = useRef<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { institutionalId: "", password: "" },
  });

  const institutionalIdInvalid = Boolean(errors.institutionalId || errors.root);
  const passwordInvalid = Boolean(errors.password || errors.root);
  const errorMessage =
    errors.institutionalId?.message ??
    errors.password?.message ??
    errors.root?.message;

  useEffect(() => {
    if (!errorMessage) return;

    const id = showError(errorMessage, {
      id: "login-error",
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

  const onSubmit = handleSubmit(async ({ institutionalId, password }) => {
    clearErrors("root");

    try {
      const session = await authService.signIn({
        identifier: institutionalId,
        password,
      });
      router.replace(getRoleHomePath(session.user.role));
    } catch (error) {
      setError("root", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Unable to sign in. Please try again.",
      });
    }
  });

  return (
    <>
      <AuthCard>
        <header className="flex flex-col gap-md">
          <Logo />

          <div className="flex flex-col gap-xxs">
            <h1 className="font-ui text-portal-title text-balance text-slate-900">
              Sign in to your account
            </h1>
            <p className="font-sans text-small text-pretty text-slate-500">
              Access your assessments, scores, and academic records.
            </p>
          </div>
        </header>

        <form
          className="flex flex-col gap-lg"
          noValidate
          aria-busy={isSubmitting}
          onChange={() => {
            if (errors.root) clearErrors("root");
          }}
          onSubmit={onSubmit}
        >
          <div className="flex flex-col gap-xs">
            <label
              htmlFor="institutional-id"
              className="font-sans text-caption-strong text-slate-900"
            >
              Institutional ID or Email
            </label>
            <input
              id="institutional-id"
              type="text"
              autoComplete="username"
              placeholder="e.g., STU-2026-042 or name@school.edu"
              aria-invalid={institutionalIdInvalid}
              disabled={isSubmitting}
              className={`${authFieldClassName} ${
                institutionalIdInvalid
                  ? "border-status-error"
                  : "border-slate-border"
              } tabular-nums disabled:cursor-not-allowed disabled:bg-slate-canvas disabled:opacity-60`}
              {...register("institutionalId", {
                required: "Enter your institutional ID or email.",
              })}
            />
          </div>

          <div className="flex flex-col gap-xs">
            <div className="flex items-center justify-between gap-xs">
              <label
                htmlFor="password"
                className="font-sans text-caption-strong text-slate-900"
              >
                Password
              </label>
              {isSubmitting ? (
                <span className="font-sans text-chip text-academic-navy">
                  Forgot password?
                </span>
              ) : (
                <Link
                  href="/auth/forgot-password"
                  className="font-sans text-chip text-academic-navy transition-colors ease-state hover:text-slate-900"
                >
                  Forgot password?
                </Link>
              )}
            </div>

            <div
              className={`relative flex items-center ${
                isSubmitting ? "opacity-60" : ""
              }`}
            >
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={passwordInvalid}
                disabled={isSubmitting}
                className={`${authFieldClassName} pr-xxl ${
                  passwordInvalid
                    ? "border-status-error"
                    : "border-slate-border"
                } disabled:cursor-not-allowed disabled:bg-slate-canvas`}
                {...register("password", {
                  required: "Enter your password.",
                })}
              />
              <PasswordVisibilityToggle
                visible={showPassword}
                onToggle={() => setShowPassword((visible) => !visible)}
                controls="password"
                disabled={isSubmitting}
              />
            </div>
          </div>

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
              {isSubmitting ? "Verifying credentials..." : "Sign In"}
            </span>
          </button>
        </form>

        <p className="font-sans text-small text-slate-500">
          Demo accounts: STU-2026-042, TUT-014, or ADMIN-001.
          <br />
          Password for each: DemoPass123!
        </p>
      </AuthCard>
    </>
  );
}

