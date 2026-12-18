type QuestionNavigatorProps = {
  currentQuestion: number;
  questionCount: number;
  answeredQuestions: Set<number>;
  flaggedQuestions: Set<number>;
  isSubmitted: boolean;
  isSaving: boolean;
  onSelectQuestion: (questionNumber: number) => void;
  onReviewSubmission: () => void;
};

export function QuestionNavigator({
  currentQuestion,
  questionCount,
  answeredQuestions,
  flaggedQuestions,
  isSubmitted,
  isSaving,
  onSelectQuestion,
  onReviewSubmission,
}: QuestionNavigatorProps) {
  return (
    <aside
      aria-label="Question Navigator"
      className="flex flex-col gap-lg rounded-md bg-surface p-lg shadow-sm lg:sticky lg:top-lg lg:col-span-4"
    >
      <div className="flex flex-col gap-xxs">
        <h2 className="font-body text-body-strong text-slate-900">
          Question Navigator
        </h2>
        <p className="font-small text-small tabular-nums text-slate-600">
          {answeredQuestions.size} of {questionCount} Answered
        </p>
      </div>

      <div className="grid grid-cols-5 justify-items-center gap-xs">
        {Array.from({ length: questionCount }, (_, index) => {
          const questionNumber = index + 1;
          const isCurrent = currentQuestion === questionNumber;
          const isAnswered = answeredQuestions.has(questionNumber);
          const isFlagged = flaggedQuestions.has(questionNumber);

          return (
            <button
              key={questionNumber}
              type="button"
              aria-label={`Question ${questionNumber}${isAnswered ? ", answered" : ", unanswered"}${isFlagged ? ", flagged for review" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
              disabled={isSubmitted || isSaving}
              onClick={() => onSelectQuestion(questionNumber)}
              className={[
                "inline-flex h-10 w-10 items-center justify-center rounded-md font-caption text-caption-strong tabular-nums transition-colors duration-state-change ease-state-change",
                isCurrent
                  ? "border-2 border-academic-navy bg-navy-tint text-academic-navy"
                  : isFlagged
                    ? "border-2 border-status-warning bg-status-warning-bg text-status-warning"
                    : isAnswered
                      ? "bg-academic-navy text-on-academic-navy"
                      : "bg-slate-canvas text-slate-700 hover:bg-slate-soft",
              ].join(" ")}
            >
              {questionNumber}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onReviewSubmission}
        disabled={isSubmitted || isSaving}
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy transition-colors duration-state-change ease-state-change hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Review &amp; Submit Test
      </button>
    </aside>
  );
}
