"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AuthCard } from "@/components/auth-card";
import {
  authFieldClassName,
  authSubmitButtonClassName,
} from "@/components/auth-styles";
import { Logo } from "@/components/logo";
import { PasswordVisibilityToggle } from "@/components/password-visibility-toggle";
import { SpinnerIcon } from "@/components/spinner-icon";
import { useToast } from "@/components/toast";
import { AuthServiceError, authService } from "@/lib/auth/auth-service";

type ResetPasswordValues = {
  password: string;
  confirmPassword: string;
};

type PasswordRequirement = {
  test: (value: string) => boolean;
  message: string;
};

const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  {
    test: (value) => value.length >= 8,
    message: "Use at least 8 characters.",
  },
  {
    test: (value) => /[A-Z]/.test(value),
    message: "Add at least one uppercase letter.",
  },
  {
    test: (value) => /[a-z]/.test(value),
    message: "Add at least one lowercase letter.",
  },
  {
    test: (value) => /\d/.test(value),
    message: "Add at least one number.",
  },
  {
    test: (value) => /[^A-Za-z0-9]/.test(value),
    message: "Add at least one special character.",
  },
];

export function ResetPasswordCard({
  token,
  linkError = false,
}: {
  /** Reset token from the URL query string. */
  token?: string;
  /** Render the invalid/expired-link state immediately. */
  linkError?: boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">(
    linkError || !token ? "error" : "idle",
  );
  const { error: showError, dismiss } = useToast();
  const errorToastId = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    control,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  const passwordValue = useWatch({ control, name: "password" });
  const passwordInvalid = Boolean(errors.password || errors.root);
  const confirmPasswordInvalid = Boolean(errors.confirmPassword || errors.root);
  const errorMessage =
    errors.password?.message ??
    errors.confirmPassword?.message ??
    errors.root?.message;

  useEffect(() => {
    if (!errorMessage) return;

    const id = showError(errorMessage, {
      id: "reset-password-error",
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

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token) {
      setStatus("error");
      return;
    }

    try {
      await authService.resetPassword({ token, password });
      setStatus("success");
    } catch (error) {
      const isInvalidLink =
        error instanceof AuthServiceError &&
        (error.status === 400 ||
          error.status === 401 ||
          error.status === 410) &&
        /reset link|token/i.test(error.message);

      if (isInvalidLink) {
        setStatus("error");
        return;
      }

      setError("root", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your password. Please try again.",
      });
    }
  });

  if (status === "error") {
    return (
      <AuthCard>
        <header className="flex flex-col gap-md">
          <div className="flex flex-col items-center gap-md text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-status-error-border bg-status-error-bg text-status-error">
              <AlertIcon />
            </span>

            <div className="flex flex-col items-center gap-xxs">
              <h1 className="font-ui text-portal-title text-balance text-slate-900">
                Couldn&apos;t reset your password
              </h1>
              <p className="max-w-[34ch] font-sans text-small text-pretty text-slate-500">
                This reset link may be invalid or expired. Request a new link
                and try again.
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-col gap-lg">
          <Link
            href="/auth/forgot-password"
            className={`${authSubmitButtonClassName} bg-academic-navy hover:bg-slate-900`}
          >
            <span className="font-sans text-button">Request a new link</span>
          </Link>

          <div className="flex justify-center">
            <Link
              href="/auth/login"
              className="font-sans text-chip text-academic-navy transition-colors ease-state hover:text-slate-900"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthCard>
    );
  }

  if (status === "success") {
    return (
      <AuthCard>
        <header className="flex flex-col gap-md">
          <div className="flex flex-col items-center gap-md text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-status-success-border bg-status-success-bg text-status-success">
              <CheckIcon />
            </span>

            <div className="flex flex-col items-center gap-xxs">
              <h1 className="font-ui text-portal-title text-balance text-slate-900">
                Password updated
              </h1>
              <p className="max-w-[34ch] font-sans text-small text-pretty text-slate-500">
                Your password has been changed. Sign in with your new password
                to continue.
              </p>
            </div>
          </div>
        </header>

        <Link
          href="/auth/login"
          className={`${authSubmitButtonClassName} bg-academic-navy hover:bg-slate-900`}
        >
          <span className="font-sans text-button">Continue to sign in</span>
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <header className="flex flex-col gap-md">
        <Logo />

        <div className="flex flex-col gap-xxs">
          <h1 className="font-ui text-portal-title text-balance text-slate-900">
            Set a new password
          </h1>
          <p className="font-sans text-small text-pretty text-slate-500">
            Choose a strong password you haven&apos;t used before to keep your
            account secure.
          </p>
        </div>
      </header>

      <form
        className="flex flex-col gap-lg"
        noValidate
        aria-busy={isSubmitting}
        onChange={() => {
          if (errors.password || errors.confirmPassword || errors.root) {
            clearErrors();
          }
        }}
        onSubmit={onSubmit}
      >
        <div className="flex flex-col gap-xs">
          <label
            htmlFor="new-password"
            className="font-sans text-caption-strong text-slate-900"
          >
            New password
          </label>

          <div
            className={`relative flex items-center ${
              isSubmitting ? "opacity-60" : ""
            }`}
          >
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a new password"
              aria-invalid={passwordInvalid}
              aria-describedby="password-strength"
              disabled={isSubmitting}
              className={`${authFieldClassName} pr-xxl ${
                passwordInvalid ? "border-status-error" : "border-slate-border"
              } disabled:cursor-not-allowed disabled:bg-slate-canvas`}
              {...register("password", {
                required: "Enter a new password.",
                validate: (value) =>
                  PASSWORD_REQUIREMENTS.find(
                    (requirement) => !requirement.test(value),
                  )?.message ?? true,
              })}
            />
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword((visible) => !visible)}
              controls="new-password"
              disabled={isSubmitting}
            />
          </div>

          <PasswordStrengthMeter value={passwordValue ?? ""} />
        </div>

        <div className="flex flex-col gap-xs">
          <label
            htmlFor="confirm-password"
            className="font-sans text-caption-strong text-slate-900"
          >
            Confirm new password
          </label>

          <div
            className={`relative flex items-center ${
              isSubmitting ? "opacity-60" : ""
            }`}
          >
            <input
              id="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              aria-invalid={confirmPasswordInvalid}
              disabled={isSubmitting}
              className={`${authFieldClassName} pr-xxl ${
                confirmPasswordInvalid
                  ? "border-status-error"
                  : "border-slate-border"
              } disabled:cursor-not-allowed disabled:bg-slate-canvas`}
              {...register("confirmPassword", {
                required: "Re-enter your new password.",
                validate: (value) =>
                  value === getValues("password") || "Passwords do not match.",
              })}
            />
            <PasswordVisibilityToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((visible) => !visible)}
              controls="confirm-password"
              disabled={isSubmitting}
            />
          </div>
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
              {isSubmitting ? "Updating password..." : "Update Password"}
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
      </form>
    </AuthCard>
  );
}

function PasswordStrengthMeter({ value }: { value: string }) {
  const metCount = PASSWORD_REQUIREMENTS.filter((requirement) =>
    requirement.test(value),
  ).length;
  const strength = getStrength(metCount);

  return (
    <div id="password-strength" className="flex flex-col gap-xs">
      <div className="flex items-center justify-between gap-xs">
        <span className="font-sans text-small text-slate-500">
          Password strength
        </span>
        {value ? (
          <span
            className={`font-sans text-chip ${strength.textClassName}`}
            aria-hidden="true"
          >
            {strength.label}
          </span>
        ) : null}
      </div>

      <div
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={PASSWORD_REQUIREMENTS.length}
        aria-valuenow={metCount}
        aria-valuetext={value ? strength.label : "No password entered"}
        className="flex gap-xs"
      >
        {PASSWORD_REQUIREMENTS.map((requirement, index) => (
          <span
            key={requirement.message}
            className={`h-1 flex-1 rounded-full transition-colors ease-state ${
              index < metCount ? strength.barClassName : "bg-slate-border"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function getStrength(metCount: number) {
  if (metCount <= 2) {
    return {
      label: "Weak",
      textClassName: "text-status-error",
      barClassName: "bg-status-error",
    };
  }

  if (metCount === 3) {
    return {
      label: "Fair",
      textClassName: "text-status-warning",
      barClassName: "bg-status-warning",
    };
  }

  return {
    label: metCount === PASSWORD_REQUIREMENTS.length ? "Strong" : "Good",
    textClassName: "text-status-success",
    barClassName: "bg-status-success",
  };
}

function AlertIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
