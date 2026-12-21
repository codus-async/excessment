"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import {
  referenceService,
  type ReferenceSubject,
} from "@/lib/reference/reference-service";
import { tutorTestsService } from "@/lib/tests/test-service";
import type { TutorTest } from "../_data";
import { useTutorWorkspace } from "../../_components/tutor-workspace-context";
import { TutorTestsTable } from "./tutor-tests-table";

const terms = [1, 2, 3, 4];

export function TutorTestsScreen() {
  const router = useRouter();
  const { selectedClassId, selectedClassName, classesLoading } =
    useTutorWorkspace();
  const { success: showSuccess, error: showError } = useToast();
  const [term, setTerm] = useState(1);
  const [subjectId, setSubjectId] = useState("all");
  const [subjects, setSubjects] = useState<ReferenceSubject[]>([]);
  const [tests, setTests] = useState<TutorTest[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loadedKey, setLoadedKey] = useState("");
  const [busyAction, setBusyAction] = useState<
    "assign" | "duplicate" | "delete" | null
  >(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = `${selectedClassId ?? "none"}:${term}:${subjectId}:${refreshToken}`;

  useEffect(() => {
    let active = true;

    referenceService
      .listSubjects()
      .then((results) => {
        if (active) setSubjects(results);
      })
      .catch((error: unknown) => {
        if (active) showError(getErrorMessage(error));
      });

    return () => {
      active = false;
    };
  }, [showError]);

  useEffect(() => {
    if (!selectedClassId) return;

    let active = true;
    tutorTestsService
      .listTests({
        classId: selectedClassId,
        term,
        subjectId: subjectId === "all" ? undefined : subjectId,
      })
      .then((results) => {
        if (!active) return;
        setTests(results);
        setLoadedKey(requestKey);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setTests([]);
        setLoadedKey(requestKey);
        showError(getErrorMessage(error));
      });

    return () => {
      active = false;
    };
  }, [requestKey, selectedClassId, showError, subjectId, term]);

  const loading =
    classesLoading ||
    (selectedClassId !== null && loadedKey !== requestKey);
  const classTests = useMemo(
    () => (loading ? [] : tests),
    [loading, tests],
  );
  const termCount = classTests.length;
  const selectedTests = classTests.filter((test) =>
    selectedIds.has(test.id),
  );
  const selectedTest =
    selectedTests.length === 1 ? selectedTests[0] : undefined;
  const busy = busyAction !== null;

  function reloadTests() {
    setRefreshToken((current) => current + 1);
  }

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
      classTests.length > 0 &&
      classTests.every((test) => selectedIds.has(test.id));

    setSelectedIds((current) => {
      const next = new Set(current);
      for (const test of classTests) {
        if (allVisibleSelected) next.delete(test.id);
        else next.add(test.id);
      }
      return next;
    });
  }

  function editSelectedTest() {
    if (selectedTests.length === 0) return;
    const [first, ...rest] = selectedTests;
    if (!first) return;
    const editHref = `/tutor/tests/${encodeURIComponent(first.id)}/edit`;
    if (rest.length === 0) {
      router.push(editHref);
      return;
    }
    const ids = selectedTests.map((test) => test.id);
    router.push(`${editHref}?ids=${encodeURIComponent(ids.join(","))}`);
  }

  async function duplicateSelectedTest() {
    const target = selectedTests.length === 1 ? selectedTests[0] : undefined;
    if (!target || busy) return;
    setBusyAction("duplicate");
    try {
      const duplicate = await tutorTestsService.duplicateClassTest(target.id);
      setSelectedIds(new Set([duplicate.id]));
      reloadTests();
      showSuccess(`"${target.name}" duplicated as a draft class test.`);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusyAction(null);
    }
  }

  async function deleteSelectedTests() {
    if (busy || selectedTests.length === 0) return;
    const targets = selectedTests;
    const count = targets.length;
    const message =
      count === 1
        ? `Delete class test "${targets[0]?.name ?? ""}"? The Design question bank entry will not be affected.`
        : `Delete ${count} class tests? Design question bank entries will not be affected.`;
    if (!window.confirm(message)) return;
    setBusyAction("delete");
    try {
      await Promise.all(
        targets.map((target) => tutorTestsService.deleteClassTest(target.id)),
      );
      setSelectedIds(new Set());
      reloadTests();
      showSuccess(
        count === 1
          ? "Class test deleted."
          : `${count} class tests deleted.`,
      );
    } catch (error) {
      showError(getErrorMessage(error));
      setSelectedIds(new Set());
      reloadTests();
    } finally {
      setBusyAction(null);
    }
  }

  async function assignSelectedTest() {
    if (
      !selectedTest ||
      (selectedTest.status !== "approved" && selectedTest.status !== "ongoing") ||
      busy
    ) {
      return;
    }
    setBusyAction("assign");
    try {
      const updated = await tutorTestsService.assignTest(selectedTest.id);
      setTests((current) =>
        current.map((test) => (test.id === updated.id ? updated : test)),
      );
      showSuccess("Test assigned to its class.");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusyAction(null);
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
            {selectedClassName} Class • Term {term} • {termCount} Assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <div className="inline-flex h-9 items-center gap-xs rounded-md bg-surface pl-md pr-sm shadow-sm">
            <label className="sr-only" htmlFor="tutor-test-term">
              Filter by Term
            </label>
            <select
              id="tutor-test-term"
              aria-label="Filter by Term"
              value={term}
              onChange={(event) => {
                setTerm(Number(event.target.value));
                setSelectedIds(new Set());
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
              {subjectId === "all"
                ? "All Subjects"
                : (subjects.find((subject) => subject.id === subjectId)
                    ?.name ?? "All Subjects")}
            </span>
            <label className="sr-only" htmlFor="tutor-test-subject">
              Filter by subject
            </label>
            <select
              id="tutor-test-subject"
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
        </div>
      </header>

      <TutorTestsTable
        tests={classTests}
        selectedIds={selectedIds}
        onToggle={toggleTest}
        onToggleAll={toggleAllVisibleTests}
        onClear={() => setSelectedIds(new Set())}
        onEdit={editSelectedTest}
        onDuplicate={() => void duplicateSelectedTest()}
        onDelete={() => void deleteSelectedTests()}
        onAssign={
          selectedTest &&
          (selectedTest.status === "approved" ||
            selectedTest.status === "ongoing")
            ? () => void assignSelectedTest()
            : undefined
        }
        actionDisabled={busy}
        loading={loading}
      />
    </div>
  );
}
