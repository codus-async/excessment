import { Modal } from "@/components/modal";
import type { ExamAttempt } from "@/lib/examination/examination-types";
import { CheckIcon } from "./check-icon";
import { SubmissionConfirmation } from "./submission-confirmation";
import { SubmissionReceipt } from "./submission-receipt";

type SubmissionModalProps = {
  attempt: ExamAttempt;
  isSubmitting: boolean;
  isSaving: boolean;
  answeredCount: number;
  questionCount: number;
  unansweredQuestions: number[];
  isExpired: boolean;
  receiptCopied: boolean;
  receiptCopyError: boolean;
  onCopyReceiptReference: () => void;
  onConfirmSubmission: () => void;
  onReturnToAssessments: () => void;
};

export function SubmissionModal({
  attempt,
  isSubmitting,
  isSaving,
  answeredCount,
  questionCount,
  unansweredQuestions,
  isExpired,
  receiptCopied,
  receiptCopyError,
  onCopyReceiptReference,
  onConfirmSubmission,
  onReturnToAssessments,
}: SubmissionModalProps) {
  const submission = attempt.submission;

  return (
    <Modal.Content>
      <Modal.Overlay
        className={
          submission ? "bg-slate-900/40 backdrop-blur-[2px]" : undefined
        }
      />
      <Modal.Panel
        className={
          submission ? "border-0 shadow-2xl sm:max-w-[520px]" : undefined
        }
      >
        <Modal.CloseButton
          className="absolute right-lg top-lg"
          disabled={isSubmitting || (isExpired && !submission)}
          onClick={() => {
            if (submission) onReturnToAssessments();
          }}
        />
        {submission ? (
          <Modal.Header className="flex-row items-start gap-sm pr-10">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-status-success-bg text-status-success"
            >
              <CheckIcon />
            </div>
            <div className="flex min-w-0 flex-col gap-xxs">
              <Modal.Title>Test Submitted</Modal.Title>
              <Modal.Description className="text-slate-600">
                Your answers have been submitted and locked.
              </Modal.Description>
            </div>
          </Modal.Header>
        ) : (
          <Modal.Header className="pr-10">
            <Modal.Title>Confirm Test Submission</Modal.Title>
            <Modal.Description>
              Review your question summary before locking your attempt.
            </Modal.Description>
          </Modal.Header>
        )}

        {submission ? (
          <SubmissionReceipt
            student={attempt.student}
            subject={attempt.subject}
            assessmentTitle={attempt.assessmentTitle}
            submission={submission}
            receiptCopied={receiptCopied}
            receiptCopyError={receiptCopyError}
            onCopyReceiptReference={onCopyReceiptReference}
            onReturnToAssessments={onReturnToAssessments}
          />
        ) : (
          <SubmissionConfirmation
            answeredCount={answeredCount}
            questionCount={questionCount}
            unansweredQuestions={unansweredQuestions}
            isSubmitting={isSubmitting}
            isSaving={isSaving}
            isExpired={isExpired}
            onConfirmSubmission={onConfirmSubmission}
          />
        )}
      </Modal.Panel>
    </Modal.Content>
  );
}
