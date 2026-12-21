"use client";

import Link from "next/link";
import { LogoLoadingIndicator } from "@/components/logo-loading-indicator";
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
  onDuplicate?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  actionDisabled?: boolean;
  loading?: boolean;
};

function getStatusLabel(status: TutorTest["status"]) {
  return status === "pending_approval"
    ? "Pending Approval"
    : status.charAt(0).toUpperCase() + status.slice(1);
}

function getStatusClassName(status: TutorTest["status"]) {
  switch (status) {
    case "completed":
      return "bg-status-success-bg text-status-success";
    case "ongoing":
      return "bg-status-warning-bg text-status-warning";
    case "approved":
      return "bg-navy-tint text-academic-navy";
    case "pending_approval":
      return "bg-slate-canvas text-slate-700";
    default:
      return "bg-slate-canvas text-slate-600";
  }
}

function formatTimeLimit(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder > 0 ? `${minutes}m ${remainder}s` : `${minutes} mins`;
}

function formatDate(value: string | null, emptyLabel: string) {
  return value ? new Date(value).toLocaleString() : emptyLabel;
}

export function TutorTestsTable({
  tests,
  selectedIds,
  onToggle,
  onToggleAll,
  onClear,
  onEdit,
  onDuplicate,
  onDelete,
  onAssign,
  actionDisabled,
  loading = false,
}: TutorTestsTableProps) {
  const selectedTests = tests
    .filter((test) => selectedIds.has(test.id))
    .map((test) => ({ label: test.name }));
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
        onAssign={onAssign}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        pendingActions={["print", "import"]}
        allowBulkEdit
        busy={Boolean(actionDisabled)}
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
            {loading ? (
              <tr>
                <td colSpan={9}>
                  <LogoLoadingIndicator
                    label="Loading tests"
                    className="min-h-[220px]"
                  />
                </td>
              </tr>
            ) : tests.length > 0 ? (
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
                        label={`Select ${test.name}`}
                        checked={selected}
                        shape="square"
                        onChange={() => onToggle(test.id)}
                      />
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-mono text-small tabular-nums text-slate-900">
                      <Link
                        href={`/tutor/tests/${encodeURIComponent(test.id)}/edit`}
                        onClick={(event) => event.stopPropagation()}
                        className="underline-offset-2 transition-colors hover:text-academic-navy hover:underline focus-visible:text-academic-navy focus-visible:underline"
                      >
                        {test.code}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-caption text-caption-strong text-slate-900">
                      <Link
                        href={`/tutor/tests/${encodeURIComponent(test.id)}/edit`}
                        onClick={(event) => event.stopPropagation()}
                        className="underline-offset-2 transition-colors hover:text-academic-navy hover:underline focus-visible:text-academic-navy focus-visible:underline"
                      >
                        {test.subjectName ?? "—"}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {test.questionCount} Qs
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {formatTimeLimit(test.timeLimitSeconds)}
                    </td>
                    <td className="whitespace-nowrap px-md py-md">
                      <span className="inline-flex items-center rounded-pill bg-slate-canvas px-sm py-xxs font-micro text-micro tabular-nums text-slate-600">
                        —
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {formatDate(test.assignedAt, "Not assigned")}
                    </td>
                    <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                      {formatDate(test.expiresAt, "No expiry")}
                    </td>
                    <td className="whitespace-nowrap py-md pl-md pr-lg">
                      <span
                        className={[
                          "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro",
                          getStatusClassName(test.status),
                        ].join(" ")}
                      >
                        {getStatusLabel(test.status)}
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
