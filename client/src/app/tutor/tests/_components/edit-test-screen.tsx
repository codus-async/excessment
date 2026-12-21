"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoLoadingIndicator } from "@/components/logo-loading-indicator";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import { SpinnerIcon } from "@/components/spinner-icon";
import { tutorTestsService } from "@/lib/tests/test-service";
import type {
  ObjectiveQuestionInput,
  QuestionsBundleInput,
  SettingsUpdateInput,
  TestBundleDto,
} from "@/lib/tests/test-types";
import { EditTestDetailsCard } from "./edit-test-details-card";
import { EditTestOptionsCard } from "./edit-test-options-card";
import {
  EditTestQuestionsCard,
  type EditTestQuestion,
} from "./edit-test-questions-card";

type Props = {
  testId: string;
  selectedIds?: string[];
};

function isLockedStatus(status: TestBundleDto["status"]) {
  return status === "completed" || status === "archived";
}

function buildSettingsUpdate(
  formData: FormData,
  test: TestBundleDto,
  timeLimitSeconds: number,
): SettingsUpdateInput {
  const levelValue = getTextValue(formData, "level");
  const gradeThresholdValue = formData.get("gradeThreshold");
  const gradeThreshold =
    gradeThresholdValue === null
      ? test.settings.gradeThreshold
      : Number(gradeThresholdValue);
  const allowRetries = Number(formData.get("allowRetries"));

  return {
    settings: {
      animate: formData.get("animate") === "yes",
      autosave: formData.get("autosave") === "on",
      clockBehavior:
        formData.get("clockBehavior") === "never" ? "never" : "pause",
      gradeSaving:
        formData.get("gradeSaving") === "threshold" ? "threshold" : "always",
      gradeThreshold: Number.isInteger(gradeThreshold)
        ? gradeThreshold
        : test.settings.gradeThreshold,
      allowRetries: Number.isInteger(allowRetries)
        ? allowRetries
        : test.settings.allowRetries,
      resultsVisibility:
        formData.get("resultsVisibility") === "none"
          ? "none"
          : formData.get("resultsVisibility") === "grade_only"
            ? "grade_only"
            : "detailed",
      navigation:
        formData.get("navigation") === "forward_only"
          ? "forward_only"
          : "backward",
      canChangeAnswers: formData.has("canChangeAnswers"),
      progressDisplay:
        formData.get("progressDisplay") === "right_wrong"
          ? "right_wrong"
          : "complete",
      level: levelValue === "none" ? null : Number(levelValue),
      order: formData.get("order") === "fixed" ? "fixed" : "random",
      useAsDefault: formData.has("useAsDefault"),
    },
    assignedAt: getDateValue(formData.get("assignedAt")),
    expiresAt: getDateValue(formData.get("expiresAt")),
    timeLimitSeconds,
    instructions: getTextValue(formData, "instructions"),
  };
}

function getDateValue(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Enter a valid schedule date and time.");
  }
  return date.toISOString();
}

function getTextValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function parseTimeLimit(formData: FormData) {
  const preset = getTextValue(formData, "timeLimitPreset");
  if (!preset) throw new Error("Enter a time limit.");
  if (preset === "other") {
    const custom = getTextValue(formData, "timeLimitCustom");
    const match = /^(\d+):([0-5]?\d)$/.exec(custom);
    if (!match) {
      throw new Error("Enter the custom time limit as mm:ss.");
    }
    return Number(match[1]) * 60 + Number(match[2]);
  }
  return Number(preset);
}

function bundleToEditQuestions(bundle: TestBundleDto): EditTestQuestion[] {
  return bundle.objectiveQuestions.map((question) => {
    const options = [...question.options].sort(
      (left, right) => left.position - right.position,
    );
    const correctIndex = options.findIndex((option) => option.isCorrect);
    return {
      id: question.id,
      mode: question.mode,
      prompt: question.mode === "gap" ? question.gapPrompt : question.prompt,
      gapPrompt: question.gapPrompt,
      underlineText: question.underlineText,
      imageUrl: question.imageUrl,
      marks: question.marks,
      options: options.map((option) => option.label),
      correctIndex: correctIndex < 0 ? 0 : correctIndex,
    };
  });
}

function toObjectiveInputs(
  questions: EditTestQuestion[],
): ObjectiveQuestionInput[] {
  return questions.map((question, index) => {
    const prompt = question.prompt.trim();
    if (!prompt) {
      throw new Error(`Question ${index + 1} needs a prompt.`);
    }
    if (question.mode === "rich" && !question.underlineText.trim()) {
      throw new Error(`Question ${index + 1} needs underlined text.`);
    }
    const options = question.options
      .map((label, optionIndex) => ({
        label: label.trim(),
        isCorrect: optionIndex === question.correctIndex,
      }))
      .filter((option) => option.label.length > 0);
    if (options.length < 2) {
      throw new Error(`Question ${index + 1} needs at least two options.`);
    }
    if (!options.some((option) => option.isCorrect)) {
      throw new Error(`Question ${index + 1} needs a correct option.`);
    }
    return {
      mode: question.mode,
      prompt: question.mode === "gap" ? "" : prompt,
      gapPrompt: question.mode === "gap" ? prompt : question.gapPrompt,
      underlineText: question.underlineText,
      imageUrl: question.imageUrl,
      marks: question.marks,
      options,
    };
  });
}

function bundleToQuestionsInput(bundle: TestBundleDto): QuestionsBundleInput {
  return {
    passages: bundle.passages.map((passage) => ({
      title: passage.title,
      content: passage.content,
    })),
    objectiveQuestions: bundle.objectiveQuestions.map((question) => ({
      mode: question.mode,
      prompt: question.prompt,
      gapPrompt: question.gapPrompt,
      underlineText: question.underlineText,
      imageUrl: question.imageUrl,
      marks: question.marks,
      options: question.options.map((option) => ({
        label: option.label,
        isCorrect: option.isCorrect,
      })),
    })),
    theoryQuestions: bundle.theoryQuestions.map((question) => ({
      prompt: question.prompt,
      imageUrl: question.imageUrl,
      marks: question.marks,
      subQuestions: question.subQuestions.map((subQuestion) => ({
        prompt: subQuestion.prompt,
        imageUrl: subQuestion.imageUrl,
        multiline: subQuestion.multiline,
        marks: subQuestion.marks,
        nestedQuestions: subQuestion.nestedQuestions.map((nestedQuestion) => ({
          prompt: nestedQuestion.prompt,
          imageUrl: nestedQuestion.imageUrl,
          marks: nestedQuestion.marks,
        })),
      })),
    })),
  };
}

export function EditTestScreen({ testId, selectedIds }: Props) {
  const router = useRouter();
  const { success: showSuccess, error: showError } = useToast();
  const selectionKey = Array.from(
    new Set([
      testId,
      ...(selectedIds && selectedIds.length > 1 ? selectedIds : []),
    ]),
  ).join(",");
  const [loadedGroup, setLoadedGroup] = useState<{
    key: string;
    tests: TestBundleDto[] | null;
  } | null>(null);
  const [editQuestions, setEditQuestions] = useState<EditTestQuestion[]>([]);
  const [savingAction, setSavingAction] = useState<
    "settings" | "submit" | "assign" | "delete" | null
  >(null);
  const saving = savingAction !== null;

  useEffect(() => {
    let active = true;
    const ids = selectionKey.split(",");
    Promise.all(ids.map((id) => tutorTestsService.getTest(id)))
      .then((results) => {
        if (!active) return;
        setLoadedGroup({ key: selectionKey, tests: results });
        const first = results[0];
        if (first) setEditQuestions(bundleToEditQuestions(first));
      })
      .catch((error: unknown) => {
        if (!active) return;
        showError(getErrorMessage(error));
        setLoadedGroup({ key: selectionKey, tests: null });
      });

    return () => {
      active = false;
    };
  }, [selectionKey, showError]);
  const loading = loadedGroup?.key !== selectionKey;
  const tests =
    loadedGroup?.key === selectionKey ? (loadedGroup.tests ?? []) : [];
  const test = tests[0] ?? null;
  const isBulk = tests.length > 1;
  const guessedBulk = selectionKey.includes(",");
  const lockedTests = tests.filter((item) => isLockedStatus(item.status));
  const locked = isBulk
    ? lockedTests.length > 0
    : test !== null && isLockedStatus(test.status);

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!test || saving) return;
    setSavingAction("settings");
    try {
      const formData = new FormData(event.currentTarget);
      const timeLimitSeconds = parseTimeLimit(formData);
      if (
        !Number.isInteger(timeLimitSeconds) ||
        timeLimitSeconds < 1 ||
        timeLimitSeconds > 86_400
      ) {
        throw new Error("Time limit must be between 1 and 86400 seconds.");
      }

      if (isBulk) {
        const updatedTests = await Promise.all(
          tests.map(async (target) => {
            const updated = await tutorTestsService.updateTestSettings(
              target.id,
              buildSettingsUpdate(formData, target, timeLimitSeconds),
            );
            return { ...target, ...updated };
          }),
        );
        setLoadedGroup((current) =>
          current?.key === selectionKey
            ? { ...current, tests: updatedTests }
            : current,
        );
        showSuccess(`${updatedTests.length} tests updated.`);
        return;
      }

      const name = getTextValue(formData, "testName");
      const objectiveQuestions =
        test.status === "draft" && test.type === "objective"
          ? toObjectiveInputs(editQuestions)
          : null;

      if (test.status === "draft" && name !== test.name) {
        const renamed = await tutorTestsService.updateClassTest(test.id, {
          name,
        });
        setLoadedGroup((current) =>
          current?.key === selectionKey && current.tests?.[0]
            ? {
                ...current,
                tests: [
                  { ...current.tests[0], ...renamed },
                  ...current.tests.slice(1),
                ],
              }
            : current,
        );
      }

      const updated = await tutorTestsService.updateTestSettings(
        test.id,
        buildSettingsUpdate(formData, test, timeLimitSeconds),
      );

      let nextTest: TestBundleDto = {
        ...test,
        ...updated,
        name: name || updated.name,
      };

      if (objectiveQuestions) {
        const bundleInput = bundleToQuestionsInput(test);
        const savedBundle = await tutorTestsService.replaceClassQuestions(
          test.id,
          {
            ...bundleInput,
            objectiveQuestions,
          },
        );
        nextTest = savedBundle;
      }

      setLoadedGroup((current) =>
        current?.key === selectionKey && current.tests?.[0]
          ? {
              ...current,
              tests: [nextTest, ...current.tests.slice(1)],
            }
          : current,
      );
      showSuccess("Test settings saved.");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSavingAction(null);
    }
  }

  async function submitForApproval() {
    if (!test || saving || test.status !== "draft") return;
    setSavingAction("submit");
    try {
      const updated = await tutorTestsService.submitClassTest(test.id);
      setLoadedGroup((current) =>
        current?.key === selectionKey && current.tests?.[0]
          ? {
              ...current,
              tests: [
                { ...current.tests[0], ...updated },
                ...current.tests.slice(1),
              ],
            }
          : current,
      );
      showSuccess("Test submitted for approval.");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSavingAction(null);
    }
  }

  async function deleteDraftClassTest() {
    if (!test || saving || test.status !== "draft") return;
    if (
      !window.confirm(
        "Delete this draft class test? The question bank entry will not be affected.",
      )
    ) {
      return;
    }
    setSavingAction("delete");
    try {
      await tutorTestsService.deleteClassTest(test.id);
      showSuccess("Draft class test deleted.");
      router.push("/tutor/tests");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSavingAction(null);
    }
  }

  async function assignTest() {
    if (
      !test ||
      saving ||
      (test.status !== "approved" && test.status !== "ongoing")
    ) {
      return;
    }
    setSavingAction("assign");
    try {
      const updated = await tutorTestsService.assignTest(test.id);
      setLoadedGroup((current) =>
        current?.key === selectionKey && current.tests?.[0]
          ? {
              ...current,
              tests: [
                { ...current.tests[0], ...updated },
                ...current.tests.slice(1),
              ],
            }
          : current,
      );
      showSuccess("Test assigned to its class.");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSavingAction(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1160px] overflow-hidden rounded-md bg-surface shadow-sm">
        <LogoLoadingIndicator
          label={guessedBulk ? "Loading selected tests" : "Loading test details"}
          className="min-h-[320px]"
        />
      </div>
    );
  }
  if (!test) {
    return (
      <div role="alert" className="rounded-md bg-surface p-lg text-small text-slate-600">
        The requested test could not be loaded.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-lg">
      <header className="sticky top-16 z-20 -mx-md flex flex-wrap items-center justify-between gap-md bg-slate-canvas/95 px-md py-sm backdrop-blur-sm lg:top-0 lg:-mx-xl lg:px-xl">
        <div className="flex flex-col gap-xxs">
          <div className="flex flex-wrap items-center gap-sm">
            <h1 className="font-download text-portal-title text-slate-900">
              Edit Test Settings
            </h1>
            <span className="inline-flex items-center rounded-pill bg-navy-tint px-sm py-xxs font-mono text-micro tabular-nums text-academic-navy">
              {isBulk ? `${tests.length} tests` : test.code}
            </span>
          </div>
          <p className="font-small text-small text-slate-600">
            {isBulk ? (
              <>
                Configure schedule, delivery rules, and class testing options
                for {tests.length} selected tests.
              </>
            ) : (
              <>
                Configure schedule, delivery rules, and class testing options
                for {test.className ?? "this class"}.{" "}
                <span className="capitalize">
                  {test.status.replace("_", " ")}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <Link
            href="/tutor/tests"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-button text-button text-slate-900 transition-colors hover:bg-slate-canvas"
          >
            Cancel
          </Link>
          {!isBulk && test.status === "draft" ? (
            <>
              <button
                type="button"
                onClick={() => void deleteDraftClassTest()}
                disabled={saving}
                className="inline-flex h-10 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-button text-button text-status-error transition-colors hover:bg-status-error-bg disabled:opacity-60"
              >
                {savingAction === "delete" ? <SpinnerIcon /> : null}
                {savingAction === "delete" ? "Deleting…" : "Delete draft"}
              </button>
              <button
                type="button"
                onClick={() => void submitForApproval()}
                disabled={saving}
                className="inline-flex h-10 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-button text-button text-slate-900 transition-colors hover:bg-slate-canvas disabled:opacity-60"
              >
                {savingAction === "submit" ? <SpinnerIcon /> : null}
                {savingAction === "submit" ? "Submitting…" : "Submit for approval"}
              </button>
            </>
          ) : null}
          {!isBulk &&
          (test.status === "approved" || test.status === "ongoing") ? (
            <button
              type="button"
              onClick={() => void assignTest()}
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-button text-button text-slate-900 transition-colors hover:bg-slate-canvas disabled:opacity-60"
            >
              {savingAction === "assign" ? <SpinnerIcon /> : null}
              {savingAction === "assign" ? "Assigning…" : "Assign now"}
            </button>
          ) : null}
          <button
            type="submit"
            form="edit-test-form"
            disabled={saving || locked}
            className="inline-flex h-10 items-center justify-center gap-xs rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy shadow-sm transition-colors hover:bg-headline-navy disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingAction === "settings" ? <SpinnerIcon /> : null}
            <span>
              {savingAction === "settings"
                ? "Saving…"
                : isBulk
                  ? "Save All Changes"
                  : "Save Changes"}
            </span>
          </button>
        </div>
      </header>

      <form
        key={`${selectionKey}-${test.assignedAt ?? "unassigned"}-${test.updatedAt}`}
        id="edit-test-form"
        onSubmit={(event) => void saveSettings(event)}
        className="flex flex-col gap-lg"
      >
        {locked ? (
          <p className="rounded-md bg-slate-canvas p-md text-small text-slate-600">
            {isBulk
              ? `${lockedTests.length} of the selected tests ${
                  lockedTests.length === 1 ? "is" : "are"
                } completed or archived and read-only. Deselect ${
                  lockedTests.length === 1 ? "it" : "them"
                } to save changes.`
              : "Completed and archived tests are read-only."}
          </p>
        ) : null}
        <EditTestDetailsCard
          key={`details-${test.id}-${test.updatedAt}`}
          testName={test.name}
          testCode={test.code}
          questionCount={
            test.type === "objective"
              ? editQuestions.length
              : test.theoryQuestions.length
          }
          level={test.settings.level}
          order={test.settings.order}
          assignedAt={test.assignedAt}
          expiresAt={test.expiresAt}
          timeLimitSeconds={test.timeLimitSeconds}
          instructions={test.instructions}
          canEditName={!isBulk && test.status === "draft"}
        />
        <EditTestOptionsCard settings={test.settings} />
        {isBulk ? null : test.type === "objective" ? (
          <EditTestQuestionsCard
            questions={editQuestions}
            onChange={setEditQuestions}
            readOnly={test.status !== "draft"}
          />
        ) : (
          <section
            aria-labelledby="section-questions-title"
            className="flex flex-col gap-md rounded-md border border-slate-border/60 bg-surface p-lg shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-md border-b border-slate-border/60 pb-sm">
              <div className="flex items-center gap-sm">
                <h2
                  id="section-questions-title"
                  className="font-title text-title text-slate-900"
                >
                  Test Questions
                </h2>
                <span className="inline-flex items-center rounded-pill border border-slate-border bg-slate-canvas px-sm py-xxs font-micro text-micro tabular-nums text-slate-600">
                  {test.theoryQuestions.length} Questions
                </span>
              </div>
              <span className="inline-flex items-center rounded-pill border border-slate-border bg-slate-canvas px-sm py-xxs font-micro text-micro tabular-nums text-slate-600">
                {test.theoryQuestions.length} Questions
              </span>
            </div>
            {test.theoryQuestions.length > 0 ? (
              <div className="grid grid-cols-1 gap-sm">
                {test.theoryQuestions.map((question, index) => (
                  <article
                    key={question.id}
                    className="flex flex-col gap-xs rounded-md border border-slate-border/70 bg-surface p-md"
                  >
                    <div className="flex items-start gap-sm">
                      <span className="mt-xxs shrink-0 font-mono text-micro tabular-nums text-slate-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="font-caption text-caption-strong text-slate-900">
                        {question.prompt}
                      </p>
                    </div>
                    <p className="pl-8 font-small text-small text-slate-500">
                      {question.subQuestions.length} sub-questions
                      {question.subQuestions.some(
                        (subQuestion) =>
                          subQuestion.nestedQuestions.length > 0,
                      )
                        ? " with nested questions"
                        : ""}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="font-small text-small text-slate-600">
                No questions have been saved to this test yet.
              </p>
            )}
          </section>
        )}
      </form>
    </div>
  );
}
