"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  copyTheoryQuestions,
  createBlankTheoryNestedQuestion,
  createBlankTheoryQuestion,
  createBlankTheorySubQuestion,
  INITIAL_THEORY_QUESTIONS,
  type TheoryQuestionField,
  type TheoryQuestionPath,
} from "../_data";
import { TheoryQuestionCard } from "./theory-question-card";

const subjects = ["Physics", "Robotics", "Mathematics", "Chemistry"];
const weeks = [
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Week 5",
  "Week 6",
  "Term Exam",
];

export function TheoryBuilderScreen() {
  const [subject, setSubject] = useState("Physics");
  const [week, setWeek] = useState("Week 4");
  const [questions, setQuestions] = useState(() =>
    copyTheoryQuestions(INITIAL_THEORY_QUESTIONS),
  );
  const [importFileName, setImportFileName] = useState("");
  const idCounter = useRef(0);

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

  function handleImport(file: File | undefined) {
    if (file) setImportFileName(file.name);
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
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="h-9 rounded-md border border-slate-border bg-surface px-sm font-caption text-caption-strong text-slate-900 shadow-sm focus:border-academic-navy focus:ring-academic-navy"
            >
              {subjects.map((option) => (
                <option key={option} value={option}>
                  {option}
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
          <label className="inline-flex h-9 cursor-pointer items-center gap-xs rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 shadow-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.csv"
              aria-label="Import theory questions"
              onChange={(event) => handleImport(event.target.files?.[0])}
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
            {importFileName || "Import"}
          </label>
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
            className="inline-flex h-9 items-center gap-xs rounded-md bg-academic-navy px-md font-chip text-chip text-on-academic-navy shadow-sm transition-colors duration-state-change ease-state-change hover:bg-academic-navy/90"
          >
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
            Save
          </button>
        </div>
      </footer>
    </div>
  );
}
