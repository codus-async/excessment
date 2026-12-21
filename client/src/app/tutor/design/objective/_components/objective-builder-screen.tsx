"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import { LogoLoadingIndicator } from "@/components/logo-loading-indicator";
import { SpinnerIcon } from "@/components/spinner-icon";
import {
  referenceService,
  type ReferenceSubject,
} from "@/lib/reference/reference-service";
import { tutorTestsService } from "@/lib/tests/test-service";
import type { TestBundleDto } from "@/lib/tests/test-types";
import { useTutorWorkspace } from "../../../_components/tutor-workspace-context";
import {
  createBlankQuestion,
  imageNameFromUrl,
  type ObjectiveQuestion,
  type ObjectiveQuestionField,
} from "../_data";
import { ObjectiveQuestionRow } from "./objective-question-row";
import { PassageEditor } from "./passage-editor";
import { parseObjectiveCsv } from "../_csv";

const standardWeeks = [
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Week 5",
  "Week 6",
  "Term Exam",
];
const englishWeeks = ["Week 1", "Week 2", "Week 3", "Week 4", "Term Exam"];

type Props = {
  testId?: string;
};

function newBlankQuestions(
  count: number,
  mode: "standard" | "gap" | "rich" = "standard",
) {
  return Array.from({ length: count }, (_, index) =>
    createBlankQuestion(index + 1, mode),
  );
}

function isEnglishSubject(subjectName: string) {
  return subjectName.toLowerCase().includes("english");
}

function toEditableQuestions(bundle: TestBundleDto): ObjectiveQuestion[] {
  return bundle.objectiveQuestions.map((question) => {
    const options = [...question.options].sort(
      (left, right) => left.position - right.position,
    );
    const correct = options.find((option) => option.isCorrect)?.label ?? "";
    const wrong = options
      .filter((option) => !option.isCorrect)
      .map((option) => option.label);

    return {
      id: question.id,
      mode: question.mode,
      text: question.prompt,
      gapPrompt: question.gapPrompt,
      underlineText: question.underlineText,
      imageUrl: question.imageUrl,
      imageName: imageNameFromUrl(question.imageUrl),
      marks: question.marks,
      correctAnswer: correct,
      option2: wrong[0] ?? "",
      option3: wrong[1] ?? "",
      option4: wrong[2] ?? "",
    };
  });
}

export function ObjectiveBuilderScreen({ testId }: Props) {
  const router = useRouter();
  const {
    selectedClassId,
    selectedClassName,
    isClassSelectionReady,
  } = useTutorWorkspace();
  const { success: showSuccess, error: showError } = useToast();
  const [subjects, setSubjects] = useState<ReferenceSubject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [week, setWeek] = useState("Week 4");
  const [questions, setQuestions] = useState<ObjectiveQuestion[]>(() =>
    newBlankQuestions(8),
  );
  const [csvFileName, setCsvFileName] = useState("");
  const [passageContent, setPassageContent] = useState("");
  const [draftTestId, setDraftTestId] = useState<string | null>(testId ?? null);
  const [loadedBundle, setLoadedBundle] = useState<TestBundleDto | null>(null);
  const [initialMeta, setInitialMeta] = useState<{
    subjectId: string;
    week: string;
  } | null>(null);
  const [loading, setLoading] = useState(Boolean(testId));
  const [isSaving, setIsSaving] = useState(false);
  const subject =
    subjects.find((item) => item.id === subjectId)?.name ?? "";
  const isEnglish = isEnglishSubject(subject);
  const weekOptions = isEnglish ? englishWeeks : standardWeeks;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [subjectList, bundle] = await Promise.all([
          referenceService.listSubjects(),
          testId ? tutorTestsService.getDesignTest(testId) : Promise.resolve(null),
        ]);
        if (!active) return;
        setSubjects(subjectList);

        if (bundle) {
          if (bundle.type !== "objective") {
            showError("This draft is not an objective test.");
            router.replace("/tutor/design");
            return;
          }
          setLoadedBundle(bundle);
          setDraftTestId(bundle.id);
          setSubjectId(bundle.subjectId);
          setWeek(bundle.week);
          setPassageContent(bundle.passages[0]?.content ?? "");
          const mapped = toEditableQuestions(bundle);
          setQuestions(mapped.length > 0 ? mapped : newBlankQuestions(8));
          setInitialMeta({ subjectId: bundle.subjectId, week: bundle.week });
        } else {
          const defaultSubject =
            subjectList.find(
              (item) => item.name.toLowerCase() === "physics",
            ) ?? subjectList[0];
          const defaultIsEnglish = isEnglishSubject(defaultSubject?.name ?? "");
          setSubjectId(defaultSubject?.id ?? "");
          setWeek(defaultIsEnglish ? "Term Exam" : "Week 4");
          if (defaultIsEnglish) {
            setQuestions(newBlankQuestions(8, "gap"));
          }
        }
      } catch (error) {
        if (!active) return;
        showError(getErrorMessage(error));
        if (testId) router.replace("/tutor/design");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [router, showError, testId]);

  function handleSubjectChange(nextSubjectId: string) {
    const nextSubject =
      subjects.find((item) => item.id === nextSubjectId)?.name ?? "";
    const nextIsEnglish = isEnglishSubject(nextSubject);

    setSubjectId(nextSubjectId);
    setWeek(nextIsEnglish ? "Term Exam" : "Week 4");
    setQuestions(newBlankQuestions(8, nextIsEnglish ? "gap" : "standard"));
  }

  function updateQuestion(
    id: string,
    field: ObjectiveQuestionField,
    value: string,
  ) {
    setQuestions((current) =>
      current.map((question) =>
        question.id === id ? { ...question, [field]: value } : question,
      ),
    );
  }

  function addQuestion() {
    setQuestions((current) => [
      ...current,
      createBlankQuestion(current.length + 1, isEnglish ? "gap" : "standard"),
    ]);
  }

  async function handleCsvImport(file: File | undefined) {
    if (!file) return;
    try {
      const result = parseObjectiveCsv(await file.text());
      if (result.questions.length === 0) {
        showError(result.errors[0] ?? "No valid questions found in CSV.");
        return;
      }

      setQuestions(result.questions);
      setCsvFileName(file.name);
      if (result.errors.length > 0) {
        showError(
          `${result.questions.length} questions imported. ${result.errors.join(" ")}`,
        );
      } else {
        showSuccess(
          `${result.questions.length} questions imported from CSV.`,
        );
      }
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  async function saveTest() {
    if (isSaving) return;
    if (!draftTestId && !isClassSelectionReady) return;
    setIsSaving(true);
    try {
      const subjectRow = subjects.find((item) => item.id === subjectId);
      if (!subjectRow) {
        throw new Error("Choose a subject before saving.");
      }

      let testIdToSave = draftTestId;
      if (!testIdToSave) {
        if (!selectedClassId) {
          throw new Error("Select a class before saving.");
        }
        const test = await tutorTestsService.createTest({
          name: `${week} — ${subjectRow.name}`,
          subjectId: subjectRow.id,
          classId: selectedClassId,
          term: 1,
          week,
          type: "objective",
          timeLimitSeconds: 45 * 60,
          instructions: "",
        });
        testIdToSave = test.id;
        setDraftTestId(testIdToSave);
      } else if (
        loadedBundle &&
        (!initialMeta ||
          initialMeta.subjectId !== subjectId ||
          initialMeta.week !== week)
      ) {
        await tutorTestsService.updateDesignTest(testIdToSave, {
          name: `${week} — ${subjectRow.name}`,
          subjectId: subjectRow.id,
          week,
        });
        setInitialMeta({ subjectId, week });
      }

      const objectiveQuestions = questions
        .filter((question) =>
          [
            question.text,
            question.gapPrompt,
            question.correctAnswer,
            question.option2,
            question.option3,
            question.option4,
          ].some((value) => value.trim().length > 0),
        )
        .map((question) => ({
          mode: question.mode,
          prompt: question.text.trim(),
          gapPrompt: question.gapPrompt.trim(),
          underlineText: question.underlineText.trim(),
          imageUrl: question.imageUrl.trim(),
          marks: question.marks,
          options: [
            question.correctAnswer,
            question.option2,
            question.option3,
            question.option4,
          ]
            .map((label, index) => ({
              label: label.trim(),
              isCorrect: index === 0,
            }))
            .filter((option) => option.label.length > 0),
        }));

      if (objectiveQuestions.length === 0) {
        throw new Error("Add at least one question before saving.");
      }

      const passages = isEnglish
        ? passageContent.trim()
          ? [
              {
                title: loadedBundle?.passages[0]?.title || "Passage",
                content: passageContent.trim(),
              },
            ]
          : []
        : (loadedBundle?.passages.map((passage) => ({
            title: passage.title,
            content: passage.content,
          })) ?? []);

      await tutorTestsService.replaceQuestions(testIdToSave, {
        passages,
        objectiveQuestions,
        theoryQuestions: loadedBundle?.theoryQuestions ?? [],
      });

      showSuccess("Objective test draft saved.");
      router.push("/tutor/design");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="overflow-hidden rounded-md bg-surface shadow-sm">
        <LogoLoadingIndicator
          label="Loading draft test"
          className="min-h-[320px]"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xxs">
          <h1 className="font-download text-portal-title text-slate-900">
            Create Objective Questions
          </h1>
          <p className="font-small text-small text-slate-600">
            {isEnglish
              ? "Enter objective questions in batches, with optional passage gaps and underlined words."
              : "Enter objective questions in batches of 8 or upload a CSV file instead."}{" "}
            {loadedBundle
              ? `Editing a draft for ${loadedBundle.className ?? selectedClassName}.`
              : `This test will be created for ${selectedClassName}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-md">
          <div className="flex min-w-[170px] flex-col gap-xxs">
            <label
              htmlFor="objective-subject"
              className="font-micro text-micro uppercase tracking-wider text-slate-600"
            >
              Subject
            </label>
            <select
              id="objective-subject"
              value={subjectId}
              onChange={(event) => handleSubjectChange(event.target.value)}
              disabled={subjects.length === 0}
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption-strong text-slate-900 shadow-sm focus:border-academic-navy focus:ring-academic-navy disabled:cursor-not-allowed"
            >
              {subjects.length === 0 ? (
                <option value="">Loading subjects…</option>
              ) : null}
              {subjects.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex min-w-[150px] flex-col gap-xxs">
            <label
              htmlFor="objective-week"
              className="font-micro text-micro uppercase tracking-wider text-slate-600"
            >
              Week
            </label>
            <select
              id="objective-week"
              value={week}
              onChange={(event) => setWeek(event.target.value)}
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption-strong text-slate-900 shadow-sm focus:border-academic-navy focus:ring-academic-navy"
            >
              {weekOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="inline-flex h-9 items-center gap-xs rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 shadow-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-academic-navy"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v4h14v-4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            Export
          </button>
        </div>
      </header>

      <section
        aria-label="Objective Questions Batch Editor"
        className="flex flex-col overflow-hidden rounded-md border border-slate-border/60 bg-surface shadow-sm"
      >
        {isEnglish ? (
          <PassageEditor
            content={passageContent}
            onChange={setPassageContent}
          />
        ) : null}

        <div className="w-full overflow-x-auto">
          <div
            className={[
              "hidden items-center gap-xs border-b border-slate-border/60 bg-slate-canvas/60 px-md py-sm text-slate-600 lg:flex",
              isEnglish ? "lg:min-w-[900px]" : "lg:min-w-[1000px]",
            ].join(" ")}
          >
            <span className="w-7 shrink-0 text-center font-micro text-micro uppercase tracking-wider">
              #
            </span>
            <span className="min-w-[200px] flex-1 font-micro text-micro uppercase tracking-wider">
              Question
            </span>
            {isEnglish ? null : (
              <span className="w-[96px] shrink-0 font-micro text-micro uppercase tracking-wider">
                Image
              </span>
            )}
            <span className="w-[156px] shrink-0 font-micro text-micro uppercase tracking-wider text-status-success">
              Correct Answer
            </span>
            <span className="w-[140px] shrink-0 font-micro text-micro uppercase tracking-wider">
              Option 2
            </span>
            <span className="w-[140px] shrink-0 font-micro text-micro uppercase tracking-wider">
              Option 3
            </span>
            <span className="w-[140px] shrink-0 font-micro text-micro uppercase tracking-wider">
              Option 4
            </span>
          </div>

          <div
            className={[
              "divide-y divide-slate-border/60",
              isEnglish ? "lg:min-w-[900px]" : "lg:min-w-[1000px]",
            ].join(" ")}
          >
            {questions.map((question, index) => (
              <ObjectiveQuestionRow
                key={question.id}
                question={question}
                index={index}
                onChange={(field, value) =>
                  updateQuestion(question.id, field, value)
                }
              />
            ))}
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          <label className="inline-flex h-9 cursor-pointer items-center gap-xs rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 shadow-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas">
            <input
              type="file"
              accept=".csv"
              aria-label="Import questions CSV"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void handleCsvImport(file);
              }}
              className="sr-only"
            />
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-academic-navy"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 16V4m0 0L8 8m4-4 4 4M5 14v6h14v-6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            {csvFileName || "Import"}
          </label>
          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex h-9 items-center gap-xs rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 shadow-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
            Add More
          </button>
        </div>

        <div className="flex items-center gap-sm">
          <Link
            href="/tutor/design"
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => void saveTest()}
            disabled={
              isSaving || (!draftTestId && !isClassSelectionReady)
            }
            className="inline-flex h-9 items-center gap-xs rounded-md bg-academic-navy px-md font-chip text-chip text-on-academic-navy shadow-sm transition-colors duration-state-change ease-state-change hover:bg-academic-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving || (!draftTestId && !isClassSelectionReady) ? (
              <SpinnerIcon />
            ) : (
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 4h12l3 3v13H4V4h1Zm3 0v6h8V4M8 20v-7h8v7"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            )}
            {isSaving
              ? "Saving…"
              : !draftTestId && !isClassSelectionReady
                ? "Loading class…"
                : "Save"}
          </button>
        </div>
      </footer>
    </div>
  );
}
