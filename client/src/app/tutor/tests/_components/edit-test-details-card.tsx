"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";

type Props = {
  testName: string;
  testCode: string;
  questionCount: number;
  level: number | null;
  order: "random" | "fixed";
  assignedAt: string | null;
  expiresAt: string | null;
  timeLimitSeconds: number;
  instructions: string;
  canEditName: boolean;
};

const fieldClassName =
  "h-10 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy";

const timeLimitOptions = [
  30, 60, 120, 180, 240, 300, 600, 900, 1200, 1800, 2400, 3000, 3600, 5400,
];

const levelOptions = [
  ...Array.from({ length: 10 }, (_, index) => String(index + 1)),
  "12",
  "20",
  "50",
  "100",
];

function formatSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function getTimeLimitInitial(seconds: number) {
  if (timeLimitOptions.includes(seconds)) {
    return { preset: String(seconds), custom: formatSeconds(seconds) };
  }
  return { preset: "other", custom: formatSeconds(seconds) };
}

function toDateTimeInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function formatDateTimeLabel(value: string | null) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleString();
}

export function EditTestDetailsCard({
  testName,
  testCode,
  questionCount,
  level,
  order,
  assignedAt,
  expiresAt,
  timeLimitSeconds,
  instructions,
  canEditName,
}: Props) {
  const { success: showSuccess, error: showError } = useToast();
  const initialTimeLimit = getTimeLimitInitial(timeLimitSeconds);
  const [timeLimitPreset, setTimeLimitPreset] = useState(
    initialTimeLimit.preset,
  );
  const [customTimeLimit, setCustomTimeLimit] = useState(
    initialTimeLimit.custom,
  );
  const [expiresAtValue, setExpiresAtValue] = useState(
    toDateTimeInput(expiresAt),
  );
  const availableLevels =
    level !== null && !levelOptions.includes(String(level))
      ? [...levelOptions, String(level)]
      : levelOptions;

  async function copyTestCode() {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable.");
      }
      await navigator.clipboard.writeText(testCode);
      showSuccess("Test code copied.");
    } catch {
      showError("Unable to copy the test code.");
    }
  }

  return (
    <section
      aria-labelledby="section-general-title"
      className="flex flex-col gap-lg rounded-md border border-slate-border/60 bg-surface p-lg shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm border-b border-slate-border/60 pb-sm">
        <div>
          <h2
            id="section-general-title"
            className="font-title text-title text-slate-900"
          >
            Test Details &amp; Schedule
          </h2>
          <p className="font-small text-small text-slate-500">
            Identity, availability window, timing, and student instructions.
          </p>
        </div>
        <div className="flex items-center gap-xs rounded-md border border-slate-border bg-slate-canvas px-sm py-xs">
          <span className="font-micro text-micro uppercase tracking-wider text-slate-500">
            Length
          </span>
          <span className="font-caption text-caption-strong tabular-nums text-slate-900">
            {questionCount} Qs
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-md md:grid-cols-12">
        <div className="flex flex-col gap-xxs md:col-span-5">
          <label
            htmlFor="test-name"
            className="font-caption text-caption-strong text-slate-900"
          >
            Test name
          </label>
          <input
            id="test-name"
            name="testName"
            type="text"
            defaultValue={testName}
            maxLength={200}
            required={canEditName}
            readOnly={!canEditName}
            className={`${fieldClassName} read-only:bg-slate-canvas`}
          />
        </div>

        <div className="flex flex-col gap-xxs md:col-span-3">
          <label
            htmlFor="test-code"
            className="font-caption text-caption-strong text-slate-900"
          >
            Test code
          </label>
          <div className="relative flex items-center">
            <input
              id="test-code"
              name="testCode"
              type="text"
              value={testCode}
              readOnly
              className="h-10 w-full rounded-md border border-slate-border bg-slate-canvas pl-sm pr-10 font-mono text-code tabular-nums text-slate-900 focus-visible:ring-2 focus-visible:ring-academic-navy"
            />
            <button
              type="button"
              onClick={() => void copyTestCode()}
              aria-label="Copy test code"
              title="Copy test code"
              className="absolute right-xs inline-flex h-7 w-7 items-center justify-center rounded text-slate-500 transition-colors hover:bg-surface hover:text-academic-navy"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M8 8V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-3M5 8h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-xxs md:col-span-2">
          <label
            htmlFor="test-level"
            className="font-caption text-caption-strong text-slate-900"
          >
            Level
          </label>
          <select
            id="test-level"
            name="level"
            defaultValue={level === null ? "none" : String(level)}
            className={`${fieldClassName} cursor-pointer`}
          >
            <option value="none">None</option>
            {availableLevels.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-xxs md:col-span-2">
          <label
            htmlFor="test-order"
            className="font-caption text-caption-strong text-slate-900"
          >
            Order
          </label>
          <select
            id="test-order"
            name="order"
            defaultValue={order}
            className={`${fieldClassName} cursor-pointer`}
          >
            <option value="random">Random</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-md md:grid-cols-3">
        <div className="flex flex-col gap-xs rounded-md border border-slate-border/80 bg-slate-canvas p-md">
          <div className="flex items-center justify-between gap-xs">
            <label
              htmlFor="assigned-at"
              className="font-caption text-caption-strong text-slate-900"
            >
              Assigned
            </label>
            <span className="font-mono text-micro tabular-nums text-slate-600">
              {formatDateTimeLabel(assignedAt)}
            </span>
          </div>
          <input
            id="assigned-at"
            name="assignedAt"
            type="datetime-local"
            defaultValue={toDateTimeInput(assignedAt)}
            className={`${fieldClassName} h-9`}
          />
        </div>

        <div className="flex flex-col gap-xs rounded-md border border-slate-border/80 bg-slate-canvas p-md">
          <div className="flex items-center justify-between gap-xs">
            <label
              htmlFor="expires-at"
              className="font-caption text-caption-strong text-slate-900"
            >
              Expires
            </label>
            <span className="font-micro text-micro text-slate-500">
              {expiresAtValue ? "Deadline set" : "No deadline"}
            </span>
          </div>
          <input
            id="expires-at"
            name="expiresAt"
            type="datetime-local"
            value={expiresAtValue}
            onChange={(event) => setExpiresAtValue(event.target.value)}
            className={`${fieldClassName} h-9`}
          />
        </div>

        <div className="flex flex-col gap-xs rounded-md border border-slate-border/80 bg-slate-canvas p-md">
          <div className="flex items-center justify-between gap-xs">
            <label
              htmlFor="time-limit"
              className="font-caption text-caption-strong text-slate-900"
            >
              Time limit
            </label>
            <span className="font-micro text-micro text-slate-500">mm:ss</span>
          </div>
          <select
            id="time-limit"
            name="timeLimitPreset"
            value={timeLimitPreset}
            onChange={(event) => setTimeLimitPreset(event.target.value)}
            className={`${fieldClassName} h-9 cursor-pointer tabular-nums`}
          >
            {timeLimitOptions.map((seconds) => (
              <option key={seconds} value={String(seconds)}>
                {formatSeconds(seconds)}
              </option>
            ))}
            <option value="other">Other…</option>
          </select>
          {timeLimitPreset === "other" ? (
            <input
              aria-label="Custom time limit"
              name="timeLimitCustom"
              type="text"
              value={customTimeLimit}
              onChange={(event) => setCustomTimeLimit(event.target.value)}
              placeholder="Custom (e.g. 45:00)"
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-mono text-small text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-xxs">
        <label
          htmlFor="test-instructions"
          className="font-caption text-caption-strong text-slate-900"
        >
          Instructions
        </label>
        <textarea
          id="test-instructions"
          name="instructions"
          rows={3}
          defaultValue={instructions}
          placeholder="Enter instructions shown to students before starting the test..."
          className="w-full rounded-md border border-slate-border bg-surface p-sm font-caption text-caption text-slate-900 placeholder:text-slate-500 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
        />
      </div>
    </section>
  );
}
