"use client";

import type { TutorTest } from "../_data";
import { TableCheckbox } from "../../design/_components/table-checkbox";
import { TestSelectionToolbar } from "../../design/_components/test-selection-toolbar";

type TutorTestsTableProps = {
  tests: TutorTest[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onClear: () => void;
  onEdit: () => void;
};

function getTestedClassName(test: TutorTest) {
  if (test.tested === 0) return "bg-slate-canvas text-slate-600";
  if (test.tested === test.totalStudents) {
    return "bg-status-success-bg text-status-success";
  }
  return "bg-status-warning-bg text-status-warning";
}

function getStatusClassName(status: TutorTest["status"]) {
  switch (status) {
    case "Completed":
      return "bg-status-success-bg text-status-success";
    case "Ongoing":
      return "bg-status-warning-bg text-status-warning";
    case "Approved":
      return "bg-navy-tint text-academic-navy";
    case "Pending Approval":
      return "bg-slate-canvas text-slate-700";
  }
}

export function TutorTestsTable({
  tests,
  selectedIds,
  onToggle,
  onToggleAll,
  onClear,
  onEdit,
}: TutorTestsTableProps) {
  const selectedTests = tests
    .filter((test) => selectedIds.has(test.id))
    .map((test) => ({ label: test.id }));
  const allSelected =
    tests.length > 0 && tests.every((test) => selectedIds.has(test.id));
  const someSelected = tests.some((test) => selectedIds.has(test.id));

  return (
    <section
      aria-label="Tests Data Table"
      className="flex flex-col overflow-hidden rounded-md bg-surface shadow-sm"
    >
      <TestSelectionToolbar
        selectedTests={selectedTests}
        onClear={onClear}
        onEdit={onEdit}
      />

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-border/60 bg-slate-canvas/60 text-slate-600">
              <th scope="col" className="w-12 py-sm pl-lg pr-xs">
                <TableCheckbox
                  label="Select all tests"
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  shape="square"
                  onChange={onToggleAll}
                />
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Test Code
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Subject
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Length
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Time Limit
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Tested
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Timestamp (Assigned)
              </th>
              <th scope="col" className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider">
                Expires (Date)
              </th>
              <th scope="col" className="whitespace-nowrap py-sm pl-md pr-lg font-micro text-micro uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-border/60">
            {tests.length > 0 ? (
              tests.map((test) => {
                const selected = selectedIds.has(test.id);

                return (
                  <tr
                    key={test.id}
                    aria-selected={selected}
                    onClick={(event) => {
                      if (!(event.target instanceof HTMLInputElement)) {
                        onToggle(test.id);
                      }
                    }}
                    className={[
                      "cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-slate-canvas",
                      selected ? "bg-academic-navy/[0.05]" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <td className="py-md pl-lg pr-xs">
                      <TableCheckbox
                        label={`Select ${test.id}`}
                        checked={selected}
                        shape="square"
                        onChange={() => onToggle(test.id)}
                      />
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-mono text-small tabular-nums text-slate-900">
                      {test.id}
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-caption text-caption-strong text-slate-900">
                      {test.subject}
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {test.length}
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {test.timeLimit}
                    </td>
                    <td className="whitespace-nowrap px-md py-md">
                      <span
                        className={[
                          "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro tabular-nums",
                          getTestedClassName(test),
                        ].join(" ")}
                      >
                        {test.tested} / {test.totalStudents}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {test.assignedAt}
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {test.expiresAt}
                    </td>
                    <td className="whitespace-nowrap py-md pl-md pr-lg">
                      <span
                        className={[
                          "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro",
                          getStatusClassName(test.status),
                        ].join(" ")}
                      >
                        {test.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="px-lg py-xl text-center font-caption text-caption text-slate-600"
                >
                  No assessments found for this class, term, and subject.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
