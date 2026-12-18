"use client";

import { useEffect, useRef } from "react";
import type { DesignTest } from "../_data";
import { TableCheckbox } from "./table-checkbox";
import { TestSelectionToolbar } from "./test-selection-toolbar";

type Props = {
  tests: DesignTest[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onClear: () => void;
};

export function TestsTable({
  tests,
  selectedIds,
  onToggle,
  onToggleAll,
  onClear,
}: Props) {
  const selectAllRef = useRef<HTMLInputElement>(null);
  const selectedTests = tests.filter((test) => selectedIds.has(test.id));
  const allSelected = tests.length > 0 && selectedTests.length === tests.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        selectedTests.length > 0 && !allSelected;
    }
  }, [allSelected, selectedTests.length]);

  return (
    <section
      aria-label="Tests Data Table"
      className="flex flex-col overflow-hidden rounded-md bg-surface shadow-sm"
    >
      <TestSelectionToolbar selectedTests={selectedTests} onClear={onClear} />

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-border/60 bg-slate-canvas/60 text-slate-600">
              <th scope="col" className="w-12 py-sm pl-lg pr-xs">
                <TableCheckbox
                  inputRef={selectAllRef}
                  label="Select all tests"
                  checked={allSelected}
                  indeterminate={selectedTests.length > 0 && !allSelected}
                  onChange={onToggleAll}
                />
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
                Type
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
              >
                Length
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-md py-sm font-micro text-micro uppercase tracking-wider"
              >
                Edited (Timestamp)
              </th>
              <th
                scope="col"
                className="whitespace-nowrap py-sm pl-md pr-lg font-micro text-micro uppercase tracking-wider"
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-border/60">
            {tests.map((test) => {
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
                      label={`Select ${test.week} ${test.subject}`}
                      checked={selected}
                      onChange={() => onToggle(test.id)}
                    />
                  </td>
                  <td className="whitespace-nowrap px-md py-md font-caption text-caption text-slate-900">
                    {test.week}
                  </td>
                  <td className="whitespace-nowrap px-md py-md font-caption text-caption-strong text-slate-900">
                    {test.subject}
                  </td>
                  <td className="whitespace-nowrap px-md py-md">
                    <span
                      className={[
                        "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro",
                        test.type === "Theory"
                          ? "bg-status-warning-bg text-status-warning"
                          : "bg-slate-canvas text-slate-700",
                      ].join(" ")}
                    >
                      {test.type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                    {test.length}
                  </td>
                  <td className="whitespace-nowrap px-md py-md font-small text-small tabular-nums text-slate-600">
                    {test.editedAt}
                  </td>
                  <td className="whitespace-nowrap py-md pl-md pr-lg">
                    <span className="inline-flex items-center rounded-pill bg-slate-canvas px-sm py-xxs font-micro text-micro text-slate-600">
                      {test.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
