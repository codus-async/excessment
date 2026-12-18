"use client";

import { Fragment, useState } from "react";
import { subjects } from "./results-data";

function getGradeClass(grade: string) {
  if (grade === "A+") {
    return "bg-academic-navy text-on-academic-navy";
  }

  if (grade === "B") {
    return "bg-navy-tint text-academic-navy";
  }

  return "bg-status-success-bg text-status-success";
}

export function PublishedResults() {
  const [expandedSubject, setExpandedSubject] = useState<string | null>("phy");

  function toggleSubject(subjectId: string) {
    setExpandedSubject((current) =>
      current === subjectId ? null : subjectId,
    );
  }

  return (
    <section
      aria-label="Subject Performance Breakdown"
      className="w-full overflow-hidden rounded-md bg-surface shadow-sm"
    >
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-border/60">
              <th
                scope="col"
                className="px-lg py-md font-sans text-micro text-slate-600"
              >
                Subject
              </th>
              <th
                scope="col"
                className="px-md py-md text-right font-sans text-micro text-slate-600"
              >
                Tests (25%)
              </th>
              <th
                scope="col"
                className="px-md py-md text-right font-sans text-micro text-slate-600"
              >
                Exam (60%)
              </th>
              <th
                scope="col"
                className="px-md py-md text-right font-sans text-micro text-slate-600"
              >
                Coursework (15%)
              </th>
              <th
                scope="col"
                className="px-md py-md text-right font-sans text-micro text-slate-900"
              >
                Final Score
              </th>
              <th
                scope="col"
                className="px-lg py-md text-right font-sans text-micro text-slate-600"
              >
                Grade
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-border/60 tabular-nums">
            {subjects.map((subject) => {
              const isExpanded = expandedSubject === subject.id;

              return (
                <Fragment key={subject.id}>
                  <tr
                    onClick={() => toggleSubject(subject.id)}
                    className={[
                      "cursor-pointer transition-colors duration-state-change",
                      isExpanded
                        ? "bg-slate-canvas/40 hover:bg-slate-canvas/60"
                        : "hover:bg-slate-canvas/50",
                    ].join(" ")}
                  >
                    <th
                      scope="row"
                      className="px-lg py-md text-left font-sans text-caption-strong text-slate-900"
                    >
                      {subject.name}
                    </th>
                    <td className="px-md py-md text-right font-sans text-small text-slate-600">
                      {subject.tests}
                    </td>
                    <td className="px-md py-md text-right font-sans text-small text-slate-600">
                      {subject.exam}
                    </td>
                    <td className="px-md py-md text-right font-sans text-small text-slate-600">
                      {subject.coursework}
                    </td>
                    <td className="px-md py-md text-right font-sans text-caption-strong text-slate-900">
                      {subject.finalScore}%
                    </td>
                    <td className="px-lg py-md text-right">
                      <span className="inline-flex items-center gap-sm">
                        <span
                          className={[
                            "inline-flex min-w-8 items-center justify-center rounded-pill px-xs py-xxs font-sans text-micro",
                            getGradeClass(subject.grade),
                          ].join(" ")}
                        >
                          {subject.grade}
                        </span>
                        <button
                          type="button"
                          aria-label={`${isExpanded ? "Hide" : "Show"} ${subject.name} score breakdown`}
                          aria-expanded={isExpanded}
                          aria-controls={`detail-${subject.id}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleSubject(subject.id);
                          }}
                          className="rounded p-xxs text-slate-500 hover:bg-slate-border/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className={[
                              "h-[18px] w-[18px] transition-transform duration-state-change",
                              isExpanded ? "rotate-180" : "",
                            ].join(" ")}
                          >
                            <path
                              d="m5 7.5 5 5 5-5"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </span>
                    </td>
                  </tr>
                  <tr
                    id={`detail-${subject.id}`}
                    hidden={!isExpanded}
                    className="bg-slate-canvas/50"
                  >
                    <td colSpan={6} className="px-lg py-md">
                      <div className="grid grid-cols-1 gap-md md:grid-cols-3">
                        {subject.breakdown.map((section) => (
                          <div
                            key={section.title}
                            className="flex flex-col gap-xxs"
                          >
                            <span className="font-sans text-micro text-slate-500">
                              {section.title}
                            </span>
                            <div className="flex flex-wrap items-center gap-md">
                              {section.items.map((item) => (
                                <span
                                  key={item.label}
                                  className="inline-flex items-baseline gap-xs"
                                >
                                  <span className="font-sans text-small text-slate-500">
                                    {item.label}
                                  </span>
                                  <span className="font-sans text-caption-strong text-slate-900">
                                    {item.score}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
