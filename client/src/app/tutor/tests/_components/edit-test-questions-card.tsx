"use client";

import { useMemo, useState } from "react";

export type EditTestQuestion = {
  id: string;
  mode: "standard" | "gap" | "rich";
  prompt: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  marks: number;
  options: string[];
  correctIndex: number;
};

type Props = {
  questions: EditTestQuestion[];
  onChange: (questions: EditTestQuestion[]) => void;
  readOnly?: boolean;
};

const pageSize = 6;

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

export function EditTestQuestionsCard({
  questions,
  onChange,
  readOnly = false,
}: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [showAnswers, setShowAnswers] = useState(true);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  const totalPages = Math.max(1, Math.ceil(questions.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleQuestions = useMemo(
    () => questions.slice((safePage - 1) * pageSize, safePage * pageSize),
    [questions, safePage],
  );
  const firstQuestion = (safePage - 1) * pageSize + 1;
  const lastQuestion = Math.min(safePage * pageSize, questions.length);
  const allVisibleSelected =
    visibleQuestions.length > 0 &&
    visibleQuestions.every((question) => selectedIds.has(question.id));

  function toggleAllVisible() {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const question of visibleQuestions) {
        if (allVisibleSelected) next.delete(question.id);
        else next.add(question.id);
      }
      return next;
    });
  }

  function updateQuestions(
    updater: (current: EditTestQuestion[]) => EditTestQuestion[],
  ) {
    if (readOnly) return;
    onChange(updater(questions));
  }

  function updateQuestion(
    questionId: string,
    update: (question: EditTestQuestion) => EditTestQuestion,
  ) {
    updateQuestions((current) =>
      current.map((question) =>
        question.id === questionId ? update(question) : question,
      ),
    );
  }

  function shuffleQuestions() {
    updateQuestions((current) => {
      const shuffled = [...current];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const target = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[target]] = [
          shuffled[target],
          shuffled[index],
        ];
      }
      return shuffled;
    });
    setCurrentPage(1);
  }

  function addQuestion() {
    const id = `q-${Date.now()}`;
    updateQuestions((current) => [
      ...current,
      {
        id,
        mode: "standard",
        prompt: "New question",
        gapPrompt: "",
        underlineText: "",
        imageUrl: "",
        marks: 1,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: 0,
      },
    ]);
    setCurrentPage(Math.ceil((questions.length + 1) / pageSize));
    setEditingId(id);
  }

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    setSelectedIds(new Set());
  }

  function changeQuestionOrder(index: number, offset: number) {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    updateQuestions((current) => moveItem(current, index, nextIndex));
  }

  return (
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
            {questions.length} Questions
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-md">
          <label className="inline-flex cursor-pointer select-none items-center gap-xs">
            <span className="font-small text-small text-slate-600">
              Show Answers
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={showAnswers}
                onChange={(event) => setShowAnswers(event.target.checked)}
                className="peer sr-only"
              />
              <span className="h-5 w-9 rounded-full bg-slate-border-strong transition-colors peer-checked:bg-academic-navy after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-surface after:transition-transform peer-checked:after:translate-x-4" />
            </span>
          </label>

          <div
            role="group"
            aria-label="Question layout"
            className="inline-flex rounded-md border border-slate-border bg-slate-canvas p-xxs"
          >
            <button
              type="button"
              aria-label="List view"
              aria-pressed={layout === "list"}
              onClick={() => setLayout("list")}
              className={[
                "inline-flex h-7 w-7 items-center justify-center rounded transition-all",
                layout === "list"
                  ? "bg-surface text-academic-navy shadow-sm"
                  : "text-slate-500 hover:text-slate-900",
              ].join(" ")}
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 5h16M4 12h16M4 19h16"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={layout === "grid"}
              onClick={() => setLayout("grid")}
              className={[
                "inline-flex h-7 w-7 items-center justify-center rounded transition-all",
                layout === "grid"
                  ? "bg-surface text-academic-navy shadow-sm"
                  : "text-slate-500 hover:text-slate-900",
              ].join(" ")}
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-wrap items-center gap-xs">
          <label className="inline-flex h-8 cursor-pointer items-center gap-xs rounded-md border border-slate-border bg-slate-canvas px-sm font-chip text-chip text-slate-900 transition-colors hover:bg-navy-tint/40">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleAllVisible}
              className="h-4 w-4 cursor-pointer rounded border-slate-border text-academic-navy focus:ring-academic-navy"
            />
            <span>Select all</span>
          </label>
          <button
            type="button"
            onClick={shuffleQuestions}
            disabled={readOnly}
            className="inline-flex h-8 items-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-700 transition-colors hover:border-academic-navy/50 hover:text-academic-navy disabled:pointer-events-none disabled:opacity-50"
          >
            <span aria-hidden="true">⤨</span>
            <span>Shuffle</span>
          </button>
          <button
            type="button"
            aria-pressed={reordering}
            disabled={readOnly}
            onClick={() => setReordering((value) => !value)}
            className="inline-flex h-8 items-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-700 transition-colors hover:border-academic-navy/50 hover:text-academic-navy disabled:pointer-events-none disabled:opacity-50"
          >
            <span aria-hidden="true">↕</span>
            <span>{reordering ? "Done reordering" : "Reorder"}</span>
          </button>
          <button
            type="button"
            title="Class exemptions are managed from the class roster."
            className="inline-flex h-8 items-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-700 transition-colors hover:border-academic-navy/50 hover:text-academic-navy"
          >
            <span aria-hidden="true">☷</span>
            <span>Exemptions</span>
          </button>
        </div>

        <button
          type="button"
          onClick={addQuestion}
          disabled={readOnly}
          className="inline-flex h-8 items-center gap-xxs rounded-md bg-navy-tint px-md font-chip text-chip text-academic-navy transition-colors hover:bg-academic-navy hover:text-on-academic-navy disabled:pointer-events-none disabled:opacity-50"
        >
          <span aria-hidden="true">+</span>
          <span>Insert Question</span>
        </button>
      </div>

      <div
        className={[
          "grid grid-cols-1 gap-sm",
          layout === "grid" ? "md:grid-cols-2" : "",
        ].join(" ")}
      >
        {visibleQuestions.map((question, visibleIndex) => {
          const questionIndex = (safePage - 1) * pageSize + visibleIndex;
          const isEditing = !readOnly && editingId === question.id;

          return (
            <article
              key={question.id}
              className="flex flex-col gap-sm rounded-md border border-slate-border/70 bg-surface p-md transition-colors hover:border-academic-navy/40"
            >
              <div className="flex items-start justify-between gap-md">
                <div className="flex min-w-0 items-start gap-sm">
                  <input
                    type="checkbox"
                    aria-label={`Select Question ${questionIndex + 1}`}
                    checked={selectedIds.has(question.id)}
                    onChange={(event) => {
                      setSelectedIds((current) => {
                        const next = new Set(current);
                        if (event.target.checked) next.add(question.id);
                        else next.delete(question.id);
                        return next;
                      });
                    }}
                    className="mt-xxs h-4 w-4 shrink-0 cursor-pointer rounded border-slate-border text-academic-navy focus:ring-academic-navy"
                  />
                  <span className="mt-xxs shrink-0 font-mono text-micro tabular-nums text-slate-500">
                    {String(questionIndex + 1).padStart(2, "0")}
                  </span>
                  {isEditing ? (
                    <textarea
                      aria-label={`Edit Question ${questionIndex + 1}`}
                      value={question.prompt}
                      onChange={(event) =>
                        updateQuestion(question.id, (current) => ({
                          ...current,
                          prompt: event.target.value,
                        }))
                      }
                      rows={2}
                      className="min-w-0 flex-1 rounded-md border border-slate-border bg-surface px-sm py-xs font-caption text-caption-strong text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
                    />
                  ) : (
                    <p className="font-caption text-caption-strong text-slate-900">
                      {question.prompt || (
                        <span className="italic text-slate-400">
                          Untitled question
                        </span>
                      )}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-xxs">
                  {reordering && !readOnly ? (
                    <>
                      <button
                        type="button"
                        aria-label={`Move Question ${questionIndex + 1} up`}
                        onClick={() => changeQuestionOrder(questionIndex, -1)}
                        disabled={questionIndex === 0}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:bg-slate-canvas hover:text-academic-navy disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move Question ${questionIndex + 1} down`}
                        onClick={() => changeQuestionOrder(questionIndex, 1)}
                        disabled={questionIndex === questions.length - 1}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:bg-slate-canvas hover:text-academic-navy disabled:opacity-40"
                      >
                        ↓
                      </button>
                    </>
                  ) : null}
                  {!readOnly ? (
                    <button
                      type="button"
                      aria-label={`${isEditing ? "Finish editing" : "Edit"} Question ${questionIndex + 1}`}
                      title={isEditing ? "Finish editing" : "Edit Question"}
                      onClick={() =>
                        setEditingId(isEditing ? null : question.id)
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-canvas hover:text-academic-navy"
                    >
                      {isEditing ? (
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="m5 12 4 4L19 6"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                          />
                        </svg>
                      ) : (
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="m14 5 5 5M4 20l4-.8L20 7.2 16.8 4 4.8 16 4 20Z"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                          />
                        </svg>
                      )}
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-xs pl-11 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.correctIndex;
                  return (
                    <div
                      key={`${question.id}-option-${optionIndex}`}
                      className={[
                        "flex min-w-0 items-center gap-xs rounded px-sm py-xs font-small text-small",
                        isCorrect && showAnswers
                          ? "bg-navy-tint/70 font-medium text-academic-navy"
                          : "bg-slate-canvas/70 text-slate-600",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "shrink-0 font-mono text-micro",
                          isCorrect && showAnswers
                            ? "font-semibold text-academic-navy"
                            : "text-slate-500",
                        ].join(" ")}
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      {isEditing ? (
                        <input
                          aria-label={`Question ${questionIndex + 1} option ${String.fromCharCode(65 + optionIndex)}`}
                          value={option}
                          onChange={(event) =>
                            updateQuestion(question.id, (current) => ({
                              ...current,
                              options: current.options.map((value, index) =>
                                index === optionIndex
                                  ? event.target.value
                                  : value,
                              ),
                            }))
                          }
                          className="min-w-0 flex-1 rounded border border-slate-border bg-surface px-xs py-xxs font-small text-small text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
                        />
                      ) : (
                        <span className="min-w-0 flex-1">{option}</span>
                      )}
                      {isEditing ? (
                        <input
                          type="radio"
                          name={`correct-answer-${question.id}`}
                          aria-label={`Mark option ${String.fromCharCode(65 + optionIndex)} correct for Question ${questionIndex + 1}`}
                          checked={isCorrect}
                          onChange={() =>
                            updateQuestion(question.id, (current) => ({
                              ...current,
                              correctIndex: optionIndex,
                            }))
                          }
                          className="h-4 w-4 shrink-0 cursor-pointer border-slate-border text-academic-navy focus:ring-academic-navy"
                        />
                      ) : null}
                      {isCorrect && showAnswers && !isEditing ? (
                        <svg
                          aria-label="Correct answer"
                          className="h-4 w-4 shrink-0"
                          fill="none"
                          role="img"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="m5 12 4 4L19 6"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                          />
                        </svg>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-sm border-t border-slate-border/60 pt-md">
        <p className="font-small text-small tabular-nums text-slate-500">
          Showing{" "}
          {questions.length > 0 ? `${firstQuestion}–${lastQuestion}` : "0"} of{" "}
          {questions.length} questions
        </p>
        <nav
          aria-label="Questions pagination"
          className="flex items-center gap-xxs"
        >
          <button
            type="button"
            aria-label="Previous page"
            disabled={safePage === 1}
            onClick={() => changePage(safePage - 1)}
            className="inline-flex h-8 items-center justify-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-600 transition-colors hover:bg-slate-canvas disabled:pointer-events-none disabled:opacity-40"
          >
            <span aria-hidden="true">‹</span>
            <span>Prev</span>
          </button>
          {Array.from({ length: totalPages }, (_, index) => {
            const page = index + 1;
            const active = page === safePage;
            return (
              <button
                key={page}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => changePage(page)}
                className={[
                  "inline-flex h-8 w-8 items-center justify-center rounded-md font-chip text-chip tabular-nums transition-colors",
                  active
                    ? "bg-academic-navy text-on-academic-navy"
                    : "border border-slate-border bg-surface text-slate-700 hover:bg-slate-canvas",
                ].join(" ")}
              >
                {page}
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Next page"
            disabled={safePage === totalPages}
            onClick={() => changePage(safePage + 1)}
            className="inline-flex h-8 items-center justify-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-700 transition-colors hover:bg-slate-canvas disabled:pointer-events-none disabled:opacity-40"
          >
            <span>Next</span>
            <span aria-hidden="true">›</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
