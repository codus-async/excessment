"use client";

import { useMemo, useState } from "react";
import type { DesignTest } from "../_data";
import { QuestionTypeModal } from "./question-type-modal";
import { TestsTable } from "./tests-table";

type Props = {
  tests: DesignTest[];
};

export function TestsDesignScreen({ tests }: Props) {
  const [subject, setSubject] = useState("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const visibleTests = useMemo(
    () =>
      subject === "all"
        ? tests
        : tests.filter((test) => test.subject === subject),
    [subject, tests],
  );

  function toggleTest(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisibleTests() {
    const allVisibleSelected =
      visibleTests.length > 0 &&
      visibleTests.every((test) => selectedIds.has(test.id));

    setSelectedIds((current) => {
      const next = new Set(current);
      for (const test of visibleTests) {
        if (allVisibleSelected) next.delete(test.id);
        else next.add(test.id);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Tests Design
          </h1>
          <p className="font-small text-small text-slate-600">
            Design and manage your own tests
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <div className="relative inline-flex h-9 items-center rounded-md bg-surface shadow-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas focus-within:ring-2 focus-within:ring-academic-navy">
            <span
              aria-hidden="true"
              className="inline-flex h-full items-center gap-xs px-md font-chip text-chip text-slate-900"
            >
              <svg
                className="h-4 w-4 shrink-0 text-slate-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 6h16M7 12h10M10 18h4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>
                {subject === "all" ? "All Subjects" : subject}
              </span>
              <svg
                className="h-4 w-4 shrink-0 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="m7 10 5 5 5-5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </span>
            <select
              aria-label="Filter by subject"
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setSelectedIds(new Set());
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
            >
              <option value="all">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Robotics">Robotics</option>
            </select>
          </div>

          <QuestionTypeModal />
        </div>
      </header>

      <TestsTable
        tests={visibleTests}
        selectedIds={selectedIds}
        onToggle={toggleTest}
        onToggleAll={toggleAllVisibleTests}
        onClear={() => setSelectedIds(new Set())}
      />
    </div>
  );
}
