"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { useToast } from "@/components/toast";
import type { TutorTest } from "../_data";
import { EditTestDetailsCard } from "./edit-test-details-card";
import { EditTestOptionsCard } from "./edit-test-options-card";
import { EditTestQuestionsCard } from "./edit-test-questions-card";

type Props = {
  test: TutorTest;
};

export function EditTestScreen({ test }: Props) {
  const { success: showSuccess, error: showError } = useToast();
  const testCode = test.id === "PHY-Y2-W3" ? "QO39HXCL" : test.id;
  const testName =
    test.id === "PHY-Y2-W3"
      ? "Physics — Week 3 Objective"
      : `${test.subject} — ${test.id}`;
  const className = test.year === "year-2" ? "Year 2" : "Year 1";

  function showNotice(message: string, isError = false) {
    if (isError) showError(message);
    else showSuccess(message);
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    showNotice("Test settings and class testing options saved.");
  }

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-lg">
      <header className="sticky top-16 z-20 -mx-md flex flex-wrap items-center justify-between gap-md bg-slate-canvas/95 px-md py-sm backdrop-blur-sm lg:top-0 lg:-mx-xl lg:px-xl">
        <div className="flex flex-col gap-xxs">
          <div className="flex flex-wrap items-center gap-sm">
            <h1 className="font-download text-portal-title text-slate-900">
              Edit Test Settings
            </h1>
            <span className="inline-flex items-center rounded-pill bg-navy-tint px-sm py-xxs font-mono text-micro tabular-nums text-academic-navy">
              {testCode}
            </span>
          </div>
          <p className="font-small text-small text-slate-600">
            Configure schedule, delivery rules, and class testing options for{" "}
            {className} Cohort.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <Link
            href="/tutor/tests"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-button text-button text-slate-900 transition-colors hover:bg-slate-canvas"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="edit-test-form"
            className="inline-flex h-10 items-center justify-center gap-xs rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy shadow-sm transition-colors hover:bg-headline-navy"
          >
            <svg
              aria-hidden="true"
              className="h-[18px] w-[18px]"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="m5 12 4 4L19 6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
            <span>Save Changes</span>
          </button>
        </div>
      </header>

      <form
        id="edit-test-form"
        onSubmit={saveSettings}
        className="flex flex-col gap-lg"
      >
        <EditTestDetailsCard
          testName={testName}
          testCode={testCode}
          questionCount={20}
          onNotice={showNotice}
        />
        <EditTestOptionsCard />
        <EditTestQuestionsCard />
      </form>
    </div>
  );
}
