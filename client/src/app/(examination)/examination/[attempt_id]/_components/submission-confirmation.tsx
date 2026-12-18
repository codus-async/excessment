import { Modal } from "@/components/modal";
import { SpinnerIcon } from "@/components/spinner-icon";

type SubmissionConfirmationProps = {
  answeredCount: number;
  questionCount: number;
  unansweredQuestions: number[];
  isSubmitting: boolean;
  isSaving: boolean;
  isExpired: boolean;
  onConfirmSubmission: () => void;
};

export function SubmissionConfirmation({
  answeredCount,
  questionCount,
  unansweredQuestions,
  isSubmitting,
  isSaving,
  isExpired,
  onConfirmSubmission,
}: SubmissionConfirmationProps) {
  return (
    <>
      <dl className="flex flex-col gap-xs rounded-md bg-slate-canvas p-md tabular-nums">
        <div className="flex items-center justify-between">
          <dt className="font-small text-small text-slate-600">Answered</dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {answeredCount} / {questionCount}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="font-small text-small text-slate-600">Unanswered</dt>
          <dd className="font-caption text-caption-strong text-status-error">
            {unansweredQuestions.length}
            {unansweredQuestions.length
              ? ` (Question ${unansweredQuestions.join(", ")})`
              : ""}
          </dd>
        </div>
      </dl>

      <div className="flex items-start gap-sm border-l-2 border-status-warning py-xs pl-md text-slate-700">
        <p className="font-small text-small text-pretty">
          {isExpired
            ? "Time is up. Confirm to complete the automatic submission; your answers will then be locked."
            : "Once submitted, your answers are permanently locked and cannot be reopened. Unanswered questions receive 0 marks."}
        </p>
      </div>

      <Modal.Footer>
        <Modal.Close
          disabled={isSubmitting || isSaving}
          className="inline-flex h-10 items-center justify-center rounded-md px-lg font-button text-button text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Return to Questions
        </Modal.Close>
        <button
          type="button"
          aria-busy={isSubmitting}
          disabled={isSubmitting || isSaving}
          onClick={onConfirmSubmission}
          className={[
            "inline-flex h-10 items-center justify-center gap-xs rounded-md px-lg font-button text-button text-on-academic-navy transition-colors duration-state-change ease-state-change disabled:cursor-not-allowed",
            isSubmitting
              ? "bg-slate-600"
              : "bg-academic-navy hover:bg-slate-900",
          ].join(" ")}
        >
          {isSubmitting ? <SpinnerIcon /> : null}
          <span>
            {isSubmitting
              ? "Submitting answers..."
              : isSaving
                ? "Saving answers..."
                : "Confirm Final Submission"}
          </span>
        </button>
      </Modal.Footer>
    </>
  );
}
