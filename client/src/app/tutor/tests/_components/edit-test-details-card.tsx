"use client";

import { useState } from "react";

type Props = {
  testName: string;
  testCode: string;
  questionCount: number;
  onNotice: (message: string, isError?: boolean) => void;
};

const fieldClassName =
  "h-10 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy";

const datePresets = [
  ["yesterday", "Yesterday"],
  ["today", "Today"],
  ["tomorrow", "Tomorrow"],
  ["other", "Other…"],
];

export function EditTestDetailsCard({
  testName,
  testCode,
  questionCount,
  onNotice,
}: Props) {
  const [expiresPreset, setExpiresPreset] = useState("never");
  const [timeLimit, setTimeLimit] = useState("50:00");

  async function copyTestCode() {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable.");
      }
      await navigator.clipboard.writeText(testCode);
      onNotice("Test code copied.");
    } catch {
      onNotice("Unable to copy the test code.", true);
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
            {questionCount} / {questionCount}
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
            className={fieldClassName}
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
              onClick={copyTestCode}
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
            defaultValue="3"
            className={`${fieldClassName} cursor-pointer`}
          >
            {["None", "Hide", ...Array.from({ length: 10 }, (_, i) => `${i + 1}`), "12", "20", "50", "100"].map(
              (level) => (
                <option key={level} value={level === "None" ? "none" : level}>
                  {level}
                </option>
              ),
            )}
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
            defaultValue="random"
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
              htmlFor="assigned-preset"
              className="font-caption text-caption-strong text-slate-900"
            >
              Assigned
            </label>
            <span className="font-mono text-micro tabular-nums text-slate-600">
              2026.12.11 1:48
            </span>
          </div>
          <time
            dateTime="2026-12-11T01:48"
            className="flex h-9 items-center rounded-md border border-slate-border bg-surface px-sm font-caption text-caption text-slate-900"
          >
            2026.12.11 1:48
          </time>
        </div>

        <div className="flex flex-col gap-xs rounded-md border border-slate-border/80 bg-slate-canvas p-md">
          <div className="flex items-center justify-between gap-xs">
            <label
              htmlFor="expires-preset"
              className="font-caption text-caption-strong text-slate-900"
            >
              Expires
            </label>
            <span className="font-micro text-micro text-slate-500">
              {expiresPreset === "never" ? "No deadline" : "Deadline set"}
            </span>
          </div>
          <select
            id="expires-preset"
            name="expiresPreset"
            value={expiresPreset}
            onChange={(event) => setExpiresPreset(event.target.value)}
            className={`${fieldClassName} h-9 cursor-pointer`}
          >
            <option value="never">Never</option>
            {datePresets.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {expiresPreset === "other" ? (
            <input
              aria-label="Custom expiry date"
              name="expiresAt"
              type="text"
              placeholder="YYYY.MM.DD HH:MM"
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-mono text-small text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
            />
          ) : null}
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
            name="timeLimit"
            value={timeLimit}
            onChange={(event) => setTimeLimit(event.target.value)}
            className={`${fieldClassName} h-9 cursor-pointer tabular-nums`}
          >
            {[
              "0:30",
              "1:00",
              "2:00",
              "3:00",
              "4:00",
              "5:00",
              "10:00",
              "15:00",
              "20:00",
              "30:00",
              "40:00",
              "50:00",
              "60:00",
              "90:00",
              "other",
            ].map((duration) => (
              <option key={duration} value={duration}>
                {duration === "other" ? "Other…" : duration}
              </option>
            ))}
          </select>
          {timeLimit === "other" ? (
            <input
              aria-label="Custom time limit"
              name="customTimeLimit"
              type="text"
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
          defaultValue="Answer all 20 objective questions within the allotted time. Show clear reasoning in your rough work and avoid refreshing the browser once the timer begins."
          placeholder="Enter instructions shown to students before starting the test..."
          className="w-full rounded-md border border-slate-border bg-surface p-sm font-caption text-caption text-slate-900 placeholder:text-slate-500 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
        />
      </div>
    </section>
  );
}
