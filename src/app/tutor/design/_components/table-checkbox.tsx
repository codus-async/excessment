import type { Ref } from "react";

type Props = {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  shape?: "circle" | "square";
  inputRef?: Ref<HTMLInputElement>;
  onChange: () => void;
};

export function TableCheckbox({
  label,
  checked,
  indeterminate = false,
  shape = "circle",
  inputRef,
  onChange,
}: Props) {
  return (
    <span className="relative inline-flex h-4 w-4 shrink-0">
      <input
        ref={inputRef}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={onChange}
        aria-checked={indeterminate ? "mixed" : checked}
        className={[
          "absolute inset-0 m-0 h-4 w-4 cursor-pointer appearance-none border border-slate-border bg-surface focus:outline-none focus:ring-2 focus:ring-academic-navy focus:ring-offset-2",
          shape === "square" ? "rounded" : "rounded-full",
          checked || indeterminate
            ? "!border-academic-navy !bg-academic-navy"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      />
      {checked ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-4 w-4"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            d="m3.5 8.25 2.75 2.75 6.25-6"
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      ) : null}
      {indeterminate ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[4px] top-[7px] z-10 h-[2px] w-2 rounded-full bg-white"
        />
      ) : null}
    </span>
  );
}
