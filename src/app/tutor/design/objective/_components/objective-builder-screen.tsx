"use client";

import { useState } from "react";
import Link from "next/link";
import {
  copyQuestions,
  createBlankQuestion,
  ENGLISH_QUESTIONS,
  PHYSICS_QUESTIONS,
  type ObjectiveQuestionField,
} from "../_data";
import { ObjectiveQuestionRow } from "./objective-question-row";
import { PassageEditor } from "./passage-editor";

const subjects = [
  "English Language",
  "Physics",
  "Robotics",
  "Mathematics",
  "Chemistry",
];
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

function newBlankQuestions(count: number) {
  return Array.from({ length: count }, (_, index) =>
    createBlankQuestion(index + 1, "standard"),
  );
}

export function ObjectiveBuilderScreen() {
  const [subject, setSubject] = useState("Physics");
  const [week, setWeek] = useState("Week 4");
  const [questions, setQuestions] = useState(() =>
    copyQuestions(PHYSICS_QUESTIONS),
  );
  const [csvFileName, setCsvFileName] = useState("");
  const isEnglish = subject === "English Language";
  const weekOptions = isEnglish ? englishWeeks : standardWeeks;

  function handleSubjectChange(nextSubject: string) {
    const nextIsEnglish = nextSubject === "English Language";

    setSubject(nextSubject);
    setWeek(nextIsEnglish ? "Term Exam" : "Week 4");

    if (nextIsEnglish) {
      setQuestions(copyQuestions(ENGLISH_QUESTIONS));
    } else if (nextSubject === "Physics") {
      setQuestions(copyQuestions(PHYSICS_QUESTIONS));
    } else {
      setQuestions(newBlankQuestions(8));
    }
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
      createBlankQuestion(current.length + 1, isEnglish ? "rich" : "standard"),
    ]);
  }

  function handleCsvImport(file: File | undefined) {
    if (file) setCsvFileName(file.name);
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
              : "Enter objective questions in batches of 8 or upload a CSV file instead."}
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
              value={subject}
              onChange={(event) => handleSubjectChange(event.target.value)}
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
        {isEnglish ? <PassageEditor /> : null}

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
              onChange={(event) => handleCsvImport(event.target.files?.[0])}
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
