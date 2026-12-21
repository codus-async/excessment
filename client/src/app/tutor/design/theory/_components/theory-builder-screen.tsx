"use client";

import { useEffect, useRef, useState } from "react";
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
  createBlankTheoryNestedQuestion,
  createBlankTheoryQuestion,
  createBlankTheorySubQuestion,
  imageNameFromUrl,
  type TheoryQuestion,
  type TheoryQuestionField,
  type TheoryQuestionPath,
} from "../_data";
import { TheoryQuestionCard } from "./theory-question-card";

const weeks = [
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Week 5",
  "Week 6",
  "Term Exam",
];

type Props = {
  testId?: string;
};

function toEditableQuestions(bundle: TestBundleDto): TheoryQuestion[] {
  return bundle.theoryQuestions.map((question) => ({
    id: question.id,
    text: question.prompt,
    imageUrl: question.imageUrl,
    imageName: imageNameFromUrl(question.imageUrl),
    marks: question.marks,
    subQuestions: question.subQuestions.map((subQuestion) => ({
      id: subQuestion.id,
      text: subQuestion.prompt,
      imageUrl: subQuestion.imageUrl,
      imageName: imageNameFromUrl(subQuestion.imageUrl),
      multiline: subQuestion.multiline,
      marks: subQuestion.marks,
      nestedQuestions: subQuestion.nestedQuestions.map((nestedQuestion) => ({
        id: nestedQuestion.id,
        text: nestedQuestion.prompt,
        imageUrl: nestedQuestion.imageUrl,
        imageName: imageNameFromUrl(nestedQuestion.imageUrl),
        marks: nestedQuestion.marks,
      })),
    })),
  }));
}

export function TheoryBuilderScreen({ testId }: Props) {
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
  const [questions, setQuestions] = useState<TheoryQuestion[]>(() =>
    Array.from({ length: 3 }, (_, index) =>
      createBlankTheoryQuestion(`root-${index + 1}`),
    ),
  );
  const [draftTestId, setDraftTestId] = useState<string | null>(testId ?? null);
  const [loadedBundle, setLoadedBundle] = useState<TestBundleDto | null>(null);
  const [initialMeta, setInitialMeta] = useState<{
    subjectId: string;
    week: string;
  } | null>(null);
  const [loading, setLoading] = useState(Boolean(testId));
  const idCounter = useRef(0);
  const [isSaving, setIsSaving] = useState(false);
  const subjectOptions = subjects.filter(
    (item) =>
      !item.name.toLowerCase().includes("english") ||
      item.id === loadedBundle?.subjectId,
  );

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
          if (bundle.type !== "theory") {
            showError("This draft is not a theory test.");
            router.replace("/tutor/design");
            return;
          }
          setLoadedBundle(bundle);
          setDraftTestId(bundle.id);
          setSubjectId(bundle.subjectId);
          setWeek(bundle.week);
          const mapped = toEditableQuestions(bundle);
          setQuestions(
            mapped.length > 0
              ? mapped
              : Array.from({ length: 3 }, (_, index) =>
                  createBlankTheoryQuestion(`root-${index + 1}`),
                ),
          );
          setInitialMeta({ subjectId: bundle.subjectId, week: bundle.week });
        } else {
          const available = subjectList.filter(
            (item) => !item.name.toLowerCase().includes("english"),
          );
          const defaultSubject =
            available.find(
              (item) => item.name.toLowerCase() === "physics",
            ) ??
            available[0] ??
            subjectList[0];
          setSubjectId(defaultSubject?.id ?? "");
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

  function createId(prefix: string) {
    const id = `${prefix}-new-${idCounter.current}`;
    idCounter.current += 1;
    return id;
  }

  function updateNode(
    path: TheoryQuestionPath,
    field: TheoryQuestionField,
    value: string,
  ) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.id !== path.rootId) return question;
        if (!path.subQuestionId) return { ...question, [field]: value };

        return {
          ...question,
          subQuestions: question.subQuestions.map((subQuestion) => {
            if (subQuestion.id !== path.subQuestionId) return subQuestion;
            if (!path.nestedQuestionId) {
              return { ...subQuestion, [field]: value };
            }

            return {
              ...subQuestion,
              nestedQuestions: subQuestion.nestedQuestions.map(
                (nestedQuestion) =>
                  nestedQuestion.id === path.nestedQuestionId
                    ? { ...nestedQuestion, [field]: value }
                    : nestedQuestion,
              ),
            };
          }),
        };
      }),
    );
  }

  function addRootQuestion() {
    const newQuestion = createBlankTheoryQuestion(createId("root"));
    setQuestions((current) => [...current, newQuestion]);
  }

  function addSubQuestion(rootId: string) {
    const newSubQuestion = createBlankTheorySubQuestion(createId("sub"));
    setQuestions((current) =>
      current.map((question) =>
        question.id === rootId
          ? {
              ...question,
              subQuestions: [...question.subQuestions, newSubQuestion],
            }
          : question,
      ),
    );
  }

  function addNestedQuestion(rootId: string, subQuestionId: string) {
    const newNestedQuestion =
      createBlankTheoryNestedQuestion(createId("nested"));
    setQuestions((current) =>
      current.map((question) =>
        question.id === rootId
          ? {
              ...question,
              subQuestions: question.subQuestions.map((subQuestion) =>
                subQuestion.id === subQuestionId
                  ? {
                      ...subQuestion,
                      nestedQuestions: [
                        ...subQuestion.nestedQuestions,
                        newNestedQuestion,
                      ],
                    }
                  : subQuestion,
              ),
            }
          : question,
      ),
    );
  }

  function removeNode(path: TheoryQuestionPath) {
    if (!path.subQuestionId) return;

    setQuestions((current) =>
      current.map((question) => {
        if (question.id !== path.rootId) return question;

        return {
          ...question,
          subQuestions: path.nestedQuestionId
            ? question.subQuestions.map((subQuestion) =>
                subQuestion.id === path.subQuestionId
                  ? {
                      ...subQuestion,
                      nestedQuestions: subQuestion.nestedQuestions.filter(
                        (nestedQuestion) =>
                          nestedQuestion.id !== path.nestedQuestionId,
                      ),
                    }
                  : subQuestion,
              )
            : question.subQuestions.filter(
                (subQuestion) => subQuestion.id !== path.subQuestionId,
              ),
        };
      }),
    );
  }

  async function saveTest() {
    if (isSaving) return;
    if (!draftTestId && !isClassSelectionReady) return;
    setIsSaving(true);
    try {
      const theoryQuestions = questions
        .filter((question) => question.text.trim().length > 0)
        .map((question) => ({
          prompt: question.text.trim(),
          imageUrl: question.imageUrl.trim(),
          marks: question.marks,
          subQuestions: question.subQuestions
            .filter((subQuestion) => subQuestion.text.trim().length > 0)
            .map((subQuestion) => ({
              prompt: subQuestion.text.trim(),
              imageUrl: subQuestion.imageUrl.trim(),
              multiline: Boolean(subQuestion.multiline),
              marks: subQuestion.marks,
              nestedQuestions: subQuestion.nestedQuestions
                .filter((nestedQuestion) => nestedQuestion.text.trim().length > 0)
                .map((nestedQuestion) => ({
                  prompt: nestedQuestion.text.trim(),
                  imageUrl: nestedQuestion.imageUrl.trim(),
                  marks: nestedQuestion.marks,
                })),
            })),
        }));
      if (theoryQuestions.length === 0) {
        throw new Error("Add at least one main question before saving.");
      }

      const subjectRow = subjectOptions.find(
        (item) => item.id === subjectId,
      );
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
          type: "theory",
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

      await tutorTestsService.replaceQuestions(testIdToSave, {
        passages: loadedBundle?.passages ?? [],
        objectiveQuestions: loadedBundle?.objectiveQuestions ?? [],
        theoryQuestions,
      });
      showSuccess("Theory test draft saved.");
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
            Create Theory Questions
          </h1>
          <p className="font-small text-small text-slate-600">
            Add theory questions, optional diagrams, and nested sub-questions.
            File import is not supported by the test API yet.{" "}
            {loadedBundle
              ? `Editing a draft for ${loadedBundle.className ?? selectedClassName}.`
              : `This test will be created for ${selectedClassName}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-md">
          <div className="flex min-w-[170px] flex-col gap-xxs">
            <label
              htmlFor="theory-subject"
              className="font-micro text-micro uppercase tracking-wider text-slate-600"
            >
              Subject
            </label>
            <select
              id="theory-subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
              disabled={subjectOptions.length === 0}
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption-strong text-slate-900 shadow-sm focus:border-academic-navy focus:ring-academic-navy disabled:cursor-not-allowed"
            >
              {subjectOptions.length === 0 ? (
                <option value="">Loading subjects…</option>
              ) : null}
              {subjectOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex min-w-[150px] flex-col gap-xxs">
            <label
              htmlFor="theory-week"
              className="font-micro text-micro uppercase tracking-wider text-slate-600"
            >
              Week
            </label>
            <select
              id="theory-week"
              value={week}
              onChange={(event) => setWeek(event.target.value)}
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption-strong text-slate-900 shadow-sm focus:border-academic-navy focus:ring-academic-navy"
            >
              {weeks.map((option) => (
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
        aria-label="Theory Questions Editor"
        className="flex flex-col overflow-hidden rounded-md border border-slate-border/60 bg-surface shadow-sm"
      >
        <div className="divide-y divide-slate-border/60">
          {questions.map((question, index) => (
            <TheoryQuestionCard
              key={question.id}
              question={question}
              index={index}
              onChangeNode={updateNode}
              onAddSubQuestion={addSubQuestion}
              onAddNestedQuestion={addNestedQuestion}
              onRemoveNode={removeNode}
            />
          ))}
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          <button
            type="button"
            onClick={addRootQuestion}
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
