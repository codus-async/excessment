import Image from "next/image";
import type {
  AnswerKey,
  ExamQuestion,
} from "@/lib/examination/examination-types";
import { CheckIcon } from "./check-icon";

type QuestionPanelProps = {
  question: ExamQuestion;
  questionCount: number;
  selectedAnswer: AnswerKey | null;
  isFlagged: boolean;
  isLocked: boolean;
  isSaving: boolean;
  onSelectAnswer: (answer: AnswerKey | null) => void;
  onToggleFlag: () => void;
  onMoveQuestion: (step: number) => void;
};

export function QuestionPanel({
  question,
  questionCount,
  selectedAnswer,
  isFlagged,
  isLocked,
  isSaving,
  onSelectAnswer,
  onToggleFlag,
  onMoveQuestion,
}: QuestionPanelProps) {
  return (
    <section
      aria-label="Active Question"
      className="flex flex-col gap-lg rounded-md bg-surface p-lg shadow-sm lg:col-span-8 lg:p-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="font-caption text-caption-strong tabular-nums text-slate-600">
          Question {question.number} of {questionCount}
        </span>
        <button
          type="button"
          aria-pressed={isFlagged}
          disabled={isLocked || isSaving}
          onClick={onToggleFlag}
          className="rounded-pill bg-slate-canvas px-sm py-xxs font-sans text-micro text-slate-700 transition-colors hover:bg-slate-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFlagged ? "Remove review flag" : "Flag for review"}
        </button>
        <span className="inline-flex items-center rounded-pill bg-slate-canvas px-sm py-xxs text-slate-600">
          <span className="font-micro text-micro">{question.marks} Marks</span>
        </span>
      </div>

      <div className="flex flex-col gap-md">
        <p className="font-download text-question-stem text-pretty text-slate-900">
          {question.prompt}
        </p>
        {question.imageUrl ? (
          <figure className="flex w-full flex-col items-center gap-xs rounded-md bg-slate-canvas p-md sm:p-lg">
            <Image
              src={question.imageUrl}
              alt={question.imageAlt ?? ""}
              width={360}
              height={130}
              unoptimized
              className="h-auto w-full max-w-[360px]"
            />
            {question.imageCaption ? (
              <figcaption className="font-micro text-micro text-slate-600">
                {question.imageCaption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>

      <div
        role="radiogroup"
        aria-label="Answer Options"
        aria-busy={isSaving}
        className="divide-y divide-slate-border/60 border-y border-slate-border/60"
      >
        {question.options.map((option) => {
          const isSelected = selectedAnswer === option.key;

          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isLocked || isSaving}
              onClick={() => onSelectAnswer(option.key)}
              className={[
                "flex w-full items-center justify-between gap-md px-sm py-md text-left transition-colors duration-state-change ease-state-change disabled:cursor-not-allowed",
                isSelected ? "bg-navy-tint/40" : "hover:bg-slate-canvas/60",
              ].join(" ")}
            >
              <span className="flex min-w-0 items-center gap-md">
                <span
                  className={[
                    "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-caption text-caption-strong",
                    isSelected
                      ? "bg-academic-navy text-on-academic-navy"
                      : "bg-slate-canvas text-slate-700",
                  ].join(" ")}
                >
                  {option.key}
                </span>
                <span className="font-nav text-nav-link tabular-nums text-slate-900">
                  {option.label}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={[
                  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-state-change ease-state-change",
                  isSelected
                    ? "bg-academic-navy text-on-academic-navy"
                    : "bg-slate-canvas text-transparent",
                ].join(" ")}
              >
                <CheckIcon />
              </span>
            </button>
          );
        })}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-sm pt-xs">
        <div className="flex items-center gap-xs">
          <button
            type="button"
            disabled={question.number === 1 || isLocked || isSaving}
            onClick={() => onMoveQuestion(-1)}
            className="inline-flex h-10 items-center justify-center rounded-md px-lg font-button text-button text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!selectedAnswer || isLocked || isSaving}
            onClick={() => onSelectAnswer(null)}
            className="inline-flex h-10 items-center justify-center rounded-md px-md font-chip text-chip text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>

        <button
          type="button"
          disabled={question.number === questionCount || isLocked || isSaving}
          onClick={() => onMoveQuestion(1)}
          className="inline-flex h-10 items-center justify-center rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy transition-colors duration-state-change ease-state-change hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next Question
        </button>
      </footer>
    </section>
  );
}
