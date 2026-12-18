"use client";

type PasswordVisibilityToggleProps = {
  /** Whether the linked field is currently rendered as plain text. */
  visible: boolean;
  onToggle: () => void;
  /** id of the password input this button controls. */
  controls: string;
  disabled?: boolean;
};

/** Eye button positioned inside a password field. */
export function PasswordVisibilityToggle({
  visible,
  onToggle,
  controls,
  disabled = false,
}: PasswordVisibilityToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={visible ? "Hide password" : "Show password"}
      aria-pressed={visible}
      aria-controls={controls}
      className="absolute top-1/2 right-xs inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-slate-500 transition-colors ease-state hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none disabled:cursor-not-allowed"
    >
      {visible ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M2.25 12s3.5-7 9.75-7 9.75 7 9.75 7-3.5 7-9.75 7S2.25 12 2.25 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.1 16.1 0 0 1-2.27 3.13" />
      <path d="M6.61 6.61A16.1 16.1 0 0 0 2.25 12s3.5 7 9.75 7a10.4 10.4 0 0 0 5.14-1.34" />
      <path d="M2.25 2.25l19.5 19.5" />
    </svg>
  );
}
