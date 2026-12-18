"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { TutorTest } from "../_data";
import { useTutorWorkspace } from "../../_components/tutor-workspace-context";
import { TutorTestsTable } from "./tutor-tests-table";

type TutorTestsScreenProps = {
  tests: TutorTest[];
};

const terms = [1, 2, 3, 4];

export function TutorTestsScreen({ tests }: TutorTestsScreenProps) {
  const router = useRouter();
  const { selectedClass } = useTutorWorkspace();
  const [term, setTerm] = useState(1);
  const [subject, setSubject] = useState("all");
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(tests[0] ? [tests[0].id] : []),
  );
  const previousClass = useRef(selectedClass);
  const classTests = useMemo(
    () => tests.filter((test) => test.year === selectedClass),
    [selectedClass, tests],
  );
  const visibleTests = useMemo(
    () =>
      classTests.filter(
        (test) =>
          test.term === term &&
          (subject === "all" || test.subject === subject),
      ),
    [classTests, subject, term],
  );
  const subjectOptions = Array.from(
    new Set(classTests.map((test) => test.subject)),
  );
  const className = selectedClass === "year-2" ? "Year 2" : "Year 1";
  const termCount = classTests.filter((test) => test.term === term).length;

  useEffect(() => {
    if (previousClass.current === selectedClass) return;
    previousClass.current = selectedClass;
    setSelectedIds(new Set());
    setSubject("all");
  }, [selectedClass]);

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

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function editSelectedTest() {
    if (selectedIds.size !== 1) return;
    const [testId] = selectedIds;
    if (testId) {
      router.push(`/tutor/tests/${encodeURIComponent(testId)}/edit`);
    }
  }

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Tests
          </h1>
          <p className="font-small text-small tabular-nums text-slate-600">
            {className} Cohort • Term {term} • {termCount} Assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <div className="inline-flex h-9 items-center gap-xs rounded-md bg-surface pl-md pr-sm shadow-sm">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-600"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M7.5 3.5v3M16.5 3.5v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            <label className="sr-only" htmlFor="tutor-test-term">
              Filter by Term
            </label>
            <select
              id="tutor-test-term"
              aria-label="Filter by Term"
              value={term}
              onChange={(event) => {
                setTerm(Number(event.target.value));
                clearSelection();
              }}
              className="cursor-pointer border-0 bg-transparent p-0 pr-6 font-chip text-chip text-slate-900 focus:ring-0"
            >
              {terms.map((termOption) => (
                <option key={termOption} value={termOption}>
                  Term {termOption}
                </option>
              ))}
            </select>
          </div>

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
            <label className="sr-only" htmlFor="tutor-test-subject">
              Filter by subject
            </label>
            <select
              id="tutor-test-subject"
              aria-label="Filter by subject"
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                clearSelection();
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjectOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <TutorTestsTable
        tests={visibleTests}
        selectedIds={selectedIds}
        onToggle={toggleTest}
        onToggleAll={toggleAllVisibleTests}
        onClear={clearSelection}
        onEdit={editSelectedTest}
      />
    </div>
  );
}
