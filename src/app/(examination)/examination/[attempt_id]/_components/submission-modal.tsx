import { Modal } from "@/components/modal";
import type { SubmissionMethod } from "./examination-data";
import { CheckIcon } from "./check-icon";
import { SubmissionConfirmation } from "./submission-confirmation";
import { SubmissionReceipt } from "./submission-receipt";

type SubmissionModalProps = {
  isSubmitted: boolean;
  isSubmitting: boolean;
  answeredCount: number;
  unansweredQuestions: number[];
  submissionMethod: SubmissionMethod;
  submittedAt: Date | null;
  receiptCopied: boolean;
  receiptCopyError: boolean;
  onCopyReceiptReference: () => void;
  onConfirmSubmission: () => void;
  onReturnToAssessments: () => void;
};

export function SubmissionModal({
  isSubmitted,
  isSubmitting,
  answeredCount,
  unansweredQuestions,
  submissionMethod,
  submittedAt,
  receiptCopied,
  receiptCopyError,
  onCopyReceiptReference,
  onConfirmSubmission,
  onReturnToAssessments,
}: SubmissionModalProps) {
  return (
    <Modal.Content>
      <Modal.Overlay
        className={
          isSubmitted ? "bg-slate-900/40 backdrop-blur-[2px]" : undefined
        }
      />
      <Modal.Panel
        className={
          isSubmitted ? "border-0 shadow-2xl sm:max-w-[520px]" : undefined
        }
      >
        <Modal.CloseButton
          className="absolute right-lg top-lg"
          disabled={isSubmitting}
          onClick={() => {
            if (isSubmitted) onReturnToAssessments();
          }}
        />
        {isSubmitted ? (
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

        {isSubmitted ? (
          <SubmissionReceipt
            answeredCount={answeredCount}
            submissionMethod={submissionMethod}
            submittedAt={submittedAt}
            receiptCopied={receiptCopied}
            receiptCopyError={receiptCopyError}
            onCopyReceiptReference={onCopyReceiptReference}
            onReturnToAssessments={onReturnToAssessments}
          />
        ) : (
          <SubmissionConfirmation
            answeredCount={answeredCount}
            unansweredQuestions={unansweredQuestions}
            isSubmitting={isSubmitting}
            onConfirmSubmission={onConfirmSubmission}
          />
        )}
      </Modal.Panel>
    </Modal.Content>
  );
}
