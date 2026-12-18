"use client";

import { subjects, terms } from "./results-data";

type ResultsHeaderProps = {
  isPublished: boolean;
  selectedTerm: string;
  showSelectedTerm: boolean;
  onPublicationChange: (isPublished: boolean) => void;
  onTermChange: (term: string) => void;
};

function downloadResults(term: string) {
  const rows = [
    [
      "Subject",
      "Tests (25%)",
      "Exam (60%)",
      "Coursework (15%)",
      "Final Score",
      "Grade",
    ],
    ...subjects.map((subject) => [
      subject.name,
      subject.tests,
      subject.exam,
      subject.coursework,
      `${subject.finalScore}%`,
      subject.grade,
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `student-results-${term
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ResultsHeader({
  isPublished,
  selectedTerm,
  showSelectedTerm,
  onPublicationChange,
  onTermChange,
}: ResultsHeaderProps) {
  return (
    <div className="flex flex-col gap-md sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-xxs">
        <div className="flex flex-wrap items-center gap-sm">
          <h1 className="font-sans text-portal-title text-slate-900">
            Results
          </h1>
          <span
            className={[
              "inline-flex items-center rounded-pill px-sm py-xxs font-sans text-micro",
              isPublished
                ? "bg-status-success-bg text-status-success"
                : "bg-status-warning-bg text-status-warning",
            ].join(" ")}
          >
            {isPublished ? "Published" : "Unpublished"}
          </span>
        </div>
        <p className="font-sans text-small text-slate-600 tabular-nums">
          2026/2027{showSelectedTerm ? ` • ${selectedTerm}` : ""}
        </p>
      </div>

      <div className="flex flex-col gap-sm sm:flex-row sm:items-end">
        {/* <fieldset>
          <legend className="mb-xxs font-sans text-micro text-slate-600">
            Result status
          </legend>
          <div
            className="inline-flex h-10 rounded-md border border-slate-border bg-surface p-xxs"
            role="group"
            aria-label="Set result publication status"
          >
            <button
              type="button"
              aria-pressed={isPublished}
              onClick={() => onPublicationChange(true)}
              className={[
                "rounded px-sm font-sans text-chip transition-colors duration-state-change",
                isPublished
                  ? "bg-academic-navy text-on-academic-navy"
                  : "text-slate-600 hover:bg-slate-canvas",
              ].join(" ")}
            >
              Published
            </button>
            <button
              type="button"
              aria-pressed={!isPublished}
              onClick={() => onPublicationChange(false)}
              className={[
                "rounded px-sm font-sans text-chip transition-colors duration-state-change",
                !isPublished
                  ? "bg-academic-navy text-on-academic-navy"
                  : "text-slate-600 hover:bg-slate-canvas",
              ].join(" ")}
            >
              Unpublished
            </button>
          </div>
        </fieldset> */}

        <div className="flex flex-col gap-xxs">
          <label
            htmlFor="student-term-filter"
            className="font-sans text-micro text-slate-600"
          >
            Term
          </label>
          <select
            id="student-term-filter"
            aria-label="Filter results by term"
            value={selectedTerm}
            onChange={(event) => onTermChange(event.currentTarget.value)}
            className="h-10 min-w-[180px] cursor-pointer rounded-md border border-slate-border bg-surface px-sm font-sans text-chip text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {terms.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={!isPublished}
          onClick={() => downloadResults(selectedTerm)}
          className={[
            "inline-flex h-10 items-center justify-center gap-xs rounded-md border px-md font-sans text-button",
            isPublished
              ? "border-academic-navy bg-academic-navy text-on-academic-navy transition-colors hover:bg-headline-navy"
              : "cursor-not-allowed border-slate-border bg-slate-soft text-slate-500",
          ].join(" ")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-[18px] w-[18px]"
          >
            <path
              d="M10 2.5v9m0 0 3.5-3.5M10 11.5 6.5 8M3.5 13.5v3h13v-3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Download Result
        </button>
      </div>
    </div>
  );
}
