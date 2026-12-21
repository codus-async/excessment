"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import {
  referenceService,
  type ReferenceSubject,
} from "@/lib/reference/reference-service";
import { tutorTestsService } from "@/lib/tests/test-service";
import { toDesignTest, type DesignTest } from "../_data";
import { QuestionTypeModal } from "./question-type-modal";
import { TestsTable } from "./tests-table";

export function TestsDesignScreen() {
  const router = useRouter();
  const { success: showSuccess, error: showError } = useToast();
  const [tests, setTests] = useState<DesignTest[]>([]);
  const [subjects, setSubjects] = useState<ReferenceSubject[]>([]);
  const [subjectId, setSubjectId] = useState("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadTests = useCallback(async () => {
    const designTests = await tutorTestsService.listDesignTests();
    setTests(designTests.map(toDesignTest));
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const [designTests, subjectList] = await Promise.all([
          tutorTestsService.listDesignTests(),
          referenceService.listSubjects(),
        ]);
        if (!active) return;
        setTests(designTests.map(toDesignTest));
        setSubjects(subjectList);
      } catch (error) {
        if (!active) return;
        setLoadError(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const visibleTests = useMemo(
    () =>
      subjectId === "all"
        ? tests
        : tests.filter((test) => test.subjectId === subjectId),
    [subjectId, tests],
  );

  const subjectLabel =
    subjectId === "all"
      ? "All Subjects"
      : (subjects.find((subject) => subject.id === subjectId)?.name ??
        "All Subjects");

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

  function editSelectedTest() {
    if (selectedIds.size !== 1) return;
    const [testId] = selectedIds;
    const test = tests.find((item) => item.id === testId);
    if (!test) return;
    const builder = test.apiType === "theory" ? "theory" : "objective";
    router.push(
      `/tutor/design/${builder}?testId=${encodeURIComponent(test.id)}`,
    );
  }

  async function duplicateSelectedTest() {
    if (selectedIds.size !== 1) return;
    const [testId] = selectedIds;
    setBusy(true);
    try {
      const duplicate =
        await tutorTestsService.duplicateDesignTest(testId);
      await loadTests();
      setSelectedIds(new Set([duplicate.id]));
      showSuccess("Test duplicated in the question bank.");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function submitSelectedTests() {
    const selected = tests.filter((test) => selectedIds.has(test.id));
    if (selected.length === 0) return;

    setBusy(true);
    try {
      const results = await Promise.allSettled(
        selected.map((test) => tutorTestsService.submitTest(test.id)),
      );
      const failed = results.filter((result) => result.status === "rejected");
      await loadTests();

      if (failed.length > 0) {
        const first = failed[0];
        showError(
          first?.status === "rejected"
            ? getErrorMessage(first.reason)
            : "Some tests could not be submitted.",
        );
      }
      if (failed.length < selected.length) {
        showSuccess(
          selected.length - failed.length === 1
            ? "Submitted to the Tests page for approval. The question bank entry remains editable."
            : `${selected.length - failed.length} tests submitted for approval. Question bank entries remain editable.`,
        );
      }
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function deleteSelectedTests() {
    const selected = tests.filter((test) => selectedIds.has(test.id));
    if (selected.length === 0) return;
    if (
      !window.confirm(
        selected.length === 1
          ? "Delete this test from the question bank? Existing submitted class tests will not be affected."
          : `Delete ${selected.length} tests from the question bank? Existing submitted class tests will not be affected.`,
      )
    ) {
      return;
    }

    setBusy(true);
    try {
      const results = await Promise.allSettled(
        selected.map((test) => tutorTestsService.deleteDesignTest(test.id)),
      );
      const failed = results.filter((result) => result.status === "rejected");
      await loadTests();
      setSelectedIds(new Set());

      if (failed.length > 0) {
        const first = failed[0];
        showError(
          first?.status === "rejected"
            ? getErrorMessage(first.reason)
            : "Some tests could not be deleted.",
        );
      }
      if (failed.length < selected.length) {
        showSuccess(
          selected.length - failed.length === 1
            ? "Test removed from the question bank."
            : `${selected.length - failed.length} tests removed from the question bank.`,
        );
      }
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Tests Design
          </h1>
          <p className="font-small text-small text-slate-600">
            Build and manage reusable question bank tests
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
              <span>{subjectLabel}</span>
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
              value={subjectId}
              onChange={(event) => {
                setSubjectId(event.target.value);
                setSelectedIds(new Set());
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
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
        onEdit={editSelectedTest}
        onDuplicate={duplicateSelectedTest}
        onSubmit={submitSelectedTests}
        onDelete={deleteSelectedTests}
        actionDisabled={busy}
        loading={loading}
        loadError={loadError}
      />
    </div>
  );
}
