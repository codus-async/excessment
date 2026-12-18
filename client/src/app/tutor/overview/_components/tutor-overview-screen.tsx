"use client";

import Link from "next/link";
import {
  useTutorWorkspace,
  type TutorClass,
} from "../../_components/tutor-workspace-context";

type CompletedTest = {
  code: string;
  year: TutorClass;
  week: string;
  subject: string;
  tested: string;
};

const completedTests: CompletedTest[] = [
  {
    code: "PHY-Y2-W3",
    year: "year-2",
    week: "Week 3",
    subject: "Physics",
    tested: "42 / 42",
  },
  {
    code: "PHY-Y2-W4",
    year: "year-2",
    week: "Week 4",
    subject: "Physics",
    tested: "42 / 42",
  },
  {
    code: "ROB-Y2-W4",
    year: "year-2",
    week: "Week 4",
    subject: "Robotics",
    tested: "41 / 42",
  },
  {
    code: "PHY-Y2-W2",
    year: "year-2",
    week: "Week 2",
    subject: "Physics",
    tested: "41 / 42",
  },
];

const summary = [
  { label: "Classes", value: "2" },
  { label: "Students", value: "84" },
  { label: "Tests", value: "4" },
];

export function TutorOverviewScreen() {
  const { selectedClass } = useTutorWorkspace();
  const visibleTests = completedTests.filter(
    (test) => test.year === selectedClass,
  );
  const selectedClassLabel = selectedClass === "year-2" ? "Year 2" : "Year 1";

  return (
    <div className="flex flex-col gap-xl">
      <header className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Workspace Overview
          </h1>
          <p className="font-small text-small tabular-nums text-slate-600">
            2026/2027 Session • Physics &amp; Robotics (Year 1 &amp; Year 2)
          </p>
        </div>
      </header>

      <section
        aria-label="Operational Summary"
        className="grid grid-cols-1 gap-md md:grid-cols-3"
      >
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-md rounded-md bg-surface p-lg shadow-sm"
          >
            <div className="flex flex-col gap-xxs">
              <span className="font-small text-small text-slate-600">
                {item.label}
              </span>
              <span className="font-download text-portal-title tabular-nums text-slate-900">
                {item.value}
              </span>
            </div>
          </div>
        ))}
      </section>

      <section
        aria-labelledby="completed-tests-title"
        className="flex flex-col gap-md"
      >
        <h2
          id="completed-tests-title"
          className="font-title text-title text-slate-900"
        >
          Completed Objective Tests
        </h2>

        <div className="flex flex-col overflow-hidden rounded-md bg-surface shadow-sm">
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-border/60 bg-slate-canvas/60 text-slate-600">
                  <th
                    scope="col"
                    className="whitespace-nowrap py-sm pl-lg pr-md font-micro text-micro uppercase tracking-wider"
                  >
                    Test Code
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
                  >
                    Week
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
                  >
                    Subject
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
                  >
                    Tested
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap py-sm pl-md pr-lg text-right font-micro text-micro uppercase tracking-wider"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-border/60">
                {visibleTests.length ? (
                  visibleTests.map((test) => (
                    <tr
                      key={test.code}
                      className="transition-colors duration-state-change ease-state-change hover:bg-slate-canvas/50"
                    >
                      <td className="whitespace-nowrap py-md pl-lg pr-md font-mono text-small tabular-nums text-slate-900">
                        {test.code}
                      </td>
                      <td className="whitespace-nowrap px-md py-md font-caption text-caption text-slate-900">
                        {test.week}
                      </td>
                      <td className="whitespace-nowrap px-md py-md font-caption text-caption-strong text-slate-900">
                        {test.subject}
                      </td>
                      <td className="whitespace-nowrap px-md py-md">
                        <span className="inline-flex items-center rounded-pill bg-status-success-bg px-sm py-xxs font-micro text-micro tabular-nums text-status-success">
                          {test.tested}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-md py-md">
                        <span className="inline-flex items-center rounded-pill bg-status-success-bg px-sm py-xxs font-micro text-micro text-status-success">
                          Completed
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-md pl-md pr-lg text-right">
                        <Link
                          href="/tutor/grades"
                          className="inline-flex h-8 items-center justify-center rounded-md bg-academic-navy px-sm font-chip text-chip text-on-academic-navy transition-colors duration-state-change ease-state-change hover:bg-academic-navy/90"
                        >
                          Enter Theory Mark
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-lg py-xl text-center font-caption text-caption text-slate-600"
                    >
                      No completed objective tests for {selectedClassLabel}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
