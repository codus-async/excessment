"use client";

import { useMemo, useState } from "react";
import { useTutorWorkspace } from "../../_components/tutor-workspace-context";
import type { TutorGrade } from "../_data";
import { GradesTable } from "./grades-table";

type GradesScreenProps = {
  grades: TutorGrade[];
};

const subjects = ["Physics", "Robotics", "Mathematics", "Chemistry"];
const terms = ["Term 1", "Term 2", "Term 3"];

function escapeCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function exportGrades(grades: TutorGrade[], subject: string, term: string) {
  const rows = [
    [
      "Student ID",
      "Student Name",
      "Weekly Tests (30%)",
      "Practicals (20%)",
      "Term Exam (50%)",
      "Total (100%)",
      "Grade",
      "Status",
    ],
    ...grades.map((grade) => [
      grade.studentId,
      grade.studentName,
      grade.weeklyTests.toFixed(2),
      grade.practicals.toFixed(2),
      grade.termExam.toFixed(2),
      `${grade.total.toFixed(2)}%`,
      grade.grade,
      grade.status,
    ]),
  ];
  const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  const filenameSubject = subject.toLowerCase().replace(/\s+/g, "-");
  const filenameTerm = term.toLowerCase().replace(/\s+/g, "-");

  download.href = url;
  download.download = `grades-${filenameSubject}-${filenameTerm}.csv`;
  document.body.append(download);
  download.click();
  download.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function GradesScreen({ grades }: GradesScreenProps) {
  const { selectedClass } = useTutorWorkspace();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("Physics");
  const [term, setTerm] = useState("Term 1");
  const classLabel = selectedClass === "year-2" ? "Year 2" : "Year 1";
  const visibleGrades = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return grades.filter(
      (grade) =>
        grade.year === selectedClass &&
        grade.subject === subject &&
        grade.term === term &&
        (!searchTerm ||
          grade.studentId.toLowerCase().includes(searchTerm) ||
          grade.studentName.toLowerCase().includes(searchTerm) ||
          grade.subject.toLowerCase().includes(searchTerm)),
    );
  }, [grades, query, selectedClass, subject, term]);

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Student Grades
          </h1>
          <p className="font-small text-small text-slate-600">
            2026/2027 • {classLabel} • {subject} • {term}
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportGrades(visibleGrades, subject, term)}
          disabled={visibleGrades.length === 0}
          className="inline-flex h-10 items-center gap-xs rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            aria-hidden="true"
            className="h-[18px] w-[18px] text-academic-navy"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 3.5v11m0 0 4-4m-4 4-4-4M5 15.5v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
          Export Grades
        </button>
      </header>

      <section
        aria-labelledby="grades-table-title"
        className="flex w-full flex-col overflow-hidden rounded-md bg-surface shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-md border-b border-slate-border/60 px-lg py-md">
          <h2
            id="grades-table-title"
            className="font-title text-title text-slate-900"
          >
            Class Gradebook
          </h2>

          <div className="flex flex-wrap items-center gap-sm">
            <div className="relative flex items-center">
              <svg
                aria-hidden="true"
                className="absolute left-sm h-4 w-4 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="10.8"
                  cy="10.8"
                  r="6.3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="m15.5 15.5 4.2 4.2"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.8"
                />
              </svg>
              <input
                type="search"
                aria-label="Search student name or ID"
                placeholder="Search student..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-9 w-[200px] rounded-md border border-slate-border bg-surface pr-sm pl-8 font-small text-small text-slate-900 placeholder:text-slate-500 focus:border-academic-navy focus:ring-academic-navy"
              />
            </div>

            <label className="sr-only" htmlFor="grades-subject-filter">
              Filter by subject
            </label>
            <select
              id="grades-subject-filter"
              aria-label="Filter grades by subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="h-9 min-w-[140px] cursor-pointer rounded-md border border-slate-border bg-surface py-xs pr-xl pl-sm font-chip text-chip text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {subjects.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="grades-term-filter">
              Filter by term
            </label>
            <select
              id="grades-term-filter"
              aria-label="Filter grades by term"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              className="h-9 min-w-[130px] cursor-pointer rounded-md border border-slate-border bg-surface py-xs pr-xl pl-sm font-chip text-chip text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {terms.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <GradesTable grades={visibleGrades} />
      </section>
    </div>
  );
}
