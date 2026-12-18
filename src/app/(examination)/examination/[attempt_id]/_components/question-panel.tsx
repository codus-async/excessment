import Image from "next/image";
import { answerOptions, questionCount } from "./examination-data";
import type { AnswerKey } from "./examination-data";
import { CheckIcon } from "./check-icon";

type QuestionPanelProps = {
  currentQuestion: number;
  selectedAnswer: AnswerKey | null;
  isSubmitted: boolean;
  onSelectAnswer: (answer: AnswerKey | null) => void;
  onMoveQuestion: (step: number) => void;
};

export function QuestionPanel({
  currentQuestion,
  selectedAnswer,
  isSubmitted,
  onSelectAnswer,
  onMoveQuestion,
}: QuestionPanelProps) {
  return (
    <section
      aria-label="Active Question"
      className="flex flex-col gap-lg rounded-md bg-surface p-lg shadow-sm lg:col-span-8 lg:p-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="font-caption text-caption-strong tabular-nums text-slate-600">
          Question {currentQuestion} of {questionCount}
        </span>
        <span className="inline-flex items-center rounded-pill bg-slate-canvas px-sm py-xxs text-slate-600">
          <span className="font-micro text-micro">5 Marks</span>
        </span>
      </div>

      {currentQuestion === 7 ? (
        <>
          <div className="flex flex-col gap-md">
            <p className="font-download text-question-stem text-pretty text-slate-900">
              A 12.0 V DC source with negligible internal resistance is
              connected across a series-parallel resistor network as shown
              below. Calculate the total equivalent resistance between
              terminals X and Y, and determine the current flowing through the
              6.0 Ω resistor.
            </p>
            <figure className="flex w-full flex-col items-center gap-xs rounded-md bg-slate-canvas p-md sm:p-lg">
              <Image
                src="/circuit-question.svg"
                alt="Series-parallel resistor circuit between terminals X and Y"
                width={360}
                height={130}
                unoptimized
                className="h-auto w-full max-w-[360px]"
              />
              <figcaption className="font-micro text-micro text-slate-600">
                Figure 7.1 — Series-parallel DC network (not drawn to scale)
              </figcaption>
            </figure>
          </div>

          <div
            role="radiogroup"
            aria-label="Answer Options"
            className="divide-y divide-slate-border/60 border-y border-slate-border/60"
          >
            {answerOptions.map((option) => {
              const isSelected = selectedAnswer === option.key;

              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isSubmitted}
                  onClick={() => onSelectAnswer(option.key)}
                  className={[
                    "flex w-full items-center justify-between gap-md px-sm py-md text-left transition-colors duration-state-change ease-state-change disabled:cursor-not-allowed",
                    isSelected
                      ? "bg-navy-tint/40"
                      : "hover:bg-slate-canvas/60",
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
        </>
      ) : (
        <div
          role="status"
          className="rounded-md bg-slate-canvas p-lg font-small text-small text-slate-600"
        >
          This preview only includes the sample content for Question 7. Select
          Question 7 to view or change its answer.
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-sm pt-xs">
        <div className="flex items-center gap-xs">
          <button
            type="button"
            disabled={currentQuestion === 1 || isSubmitted}
            onClick={() => onMoveQuestion(-1)}
            className="inline-flex h-10 items-center justify-center rounded-md px-lg font-button text-button text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          {currentQuestion === 7 ? (
            <button
              type="button"
              disabled={!selectedAnswer || isSubmitted}
              onClick={() => onSelectAnswer(null)}
              className="inline-flex h-10 items-center justify-center rounded-md px-md font-chip text-chip text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
          ) : null}
        </div>

        <button
          type="button"
          disabled={currentQuestion === questionCount || isSubmitted}
          onClick={() => onMoveQuestion(1)}
          className="inline-flex h-10 items-center justify-center rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy transition-colors duration-state-change ease-state-change hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next Question
        </button>
      </footer>
    </section>
  );
}
