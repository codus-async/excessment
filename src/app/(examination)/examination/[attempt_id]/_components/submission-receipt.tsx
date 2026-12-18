import { Modal } from "@/components/modal";
import type {
  ExamStudent,
  ExamSubmission,
} from "@/lib/examination/examination-types";
import { formatSubmissionTimestamp } from "./examination-utils";
import { CheckIcon } from "./check-icon";

type SubmissionReceiptProps = {
  student: ExamStudent;
  subject: string;
  assessmentTitle: string;
  submission: ExamSubmission;
  receiptCopied: boolean;
  receiptCopyError: boolean;
  onCopyReceiptReference: () => void;
  onReturnToAssessments: () => void;
};

export function SubmissionReceipt({
  student,
  subject,
  assessmentTitle,
  submission,
  receiptCopied,
  receiptCopyError,
  onCopyReceiptReference,
  onReturnToAssessments,
}: SubmissionReceiptProps) {
  return (
    <>
      <dl className="divide-y divide-slate-border/60 rounded-md bg-slate-canvas p-md tabular-nums">
        <div className="flex flex-wrap items-center justify-between gap-sm pb-xs">
          <dt className="font-small text-small text-slate-600">
            Student Name &amp; ID
          </dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {student.name} ({student.identifier})
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">Class</dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {student.cohort}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">Subject</dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {subject}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">Assessment</dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {assessmentTitle}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">
            Questions Answered
          </dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {submission.answeredCount} of {submission.questionCount} Answered
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">
            Submission Method
          </dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            {submission.method}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm py-xs">
          <dt className="font-small text-small text-slate-600">
            Exact Timestamp
          </dt>
          <dd className="font-caption text-caption-strong text-slate-900">
            <time dateTime={new Date(submission.submittedAt).toISOString()}>
              {formatSubmissionTimestamp(new Date(submission.submittedAt))}
            </time>
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm pt-xs">
          <dt className="font-small text-small text-slate-600">
            Receipt Reference ID
          </dt>
          <dd className="flex flex-wrap items-center gap-xs">
            <span className="inline-flex items-center gap-xs rounded bg-surface px-sm py-xxs font-mono text-micro text-slate-900">
              {submission.referenceId}
              <button
                type="button"
                aria-label={
                  receiptCopied
                    ? "Receipt reference ID copied"
                    : `Copy receipt reference ID ${submission.referenceId}`
                }
                onClick={onCopyReceiptReference}
                className="inline-flex items-center justify-center rounded text-slate-600 hover:text-academic-navy focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy"
              >
                {receiptCopied ? (
                  <CheckIcon />
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[15px] w-[15px]"
                  >
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                  </svg>
                )}
              </button>
            </span>
            {receiptCopyError ? (
              <span
                role="alert"
                className="font-small text-small text-status-error"
              >
                Unable to copy. Please copy the ID manually.
              </span>
            ) : null}
          </dd>
        </div>
      </dl>

      <Modal.Footer className="w-full border-t-0 pt-xs">
        <Modal.Close
          onClick={onReturnToAssessments}
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-academic-navy px-lg font-button text-button text-on-academic-navy transition-colors duration-state-change ease-state-change hover:bg-slate-900"
        >
          Return to Assessments
        </Modal.Close>
      </Modal.Footer>
    </>
  );
}
