"use client";

import { Modal } from "@/components/modal";
import type {
  ActiveAssessment,
  AssessmentBlock,
  StudentSummary,
} from "../_data";

type VerifyModalProps = {
  open: boolean;
  student: StudentSummary;
  assessment: ActiveAssessment | null;
  block: AssessmentBlock | undefined;
  onClose: () => void;
  onBegin: () => void;
};

export function VerifyModal({
  open,
  student,
  assessment,
  block,
  onClose,
  onBegin,
}: VerifyModalProps) {
  return (
    <Modal.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Modal.Content>
        <Modal.Overlay />
        {assessment && block ? (
          <Modal.Panel>
            <Modal.CloseButton className="absolute right-lg top-lg" />
            <Modal.Header className="pr-10">
              <Modal.Title>Pre-Test Verification</Modal.Title>
              <Modal.Description>
                Confirm your assessment details before starting the timer.
              </Modal.Description>
            </Modal.Header>

            <Modal.Body>
              <dl className="grid grid-cols-2 gap-sm rounded border border-slate-border bg-slate-canvas p-md">
                <div className="flex flex-col gap-xxs">
                  <dt className="font-sans text-micro text-slate-500">
                    Student
                  </dt>
                  <dd className="font-sans text-small tabular-nums text-slate-900">
                    {student.name} • {student.identifier}
                  </dd>
                </div>
                <div className="flex flex-col gap-xxs">
                  <dt className="font-sans text-micro text-slate-500">
                    Cohort
                  </dt>
                  <dd className="font-sans text-small text-slate-900">
                    {student.cohort}
                  </dd>
                </div>
                <div className="flex flex-col gap-xxs">
                  <dt className="font-sans text-micro text-slate-500">
                    Subject
                  </dt>
                  <dd className="font-sans text-small text-slate-900">
                    {assessment.detail}
                  </dd>
                </div>
                <div className="flex flex-col gap-xxs">
                  <dt className="font-sans text-micro text-slate-500">
                    Format
                  </dt>
                  <dd className="font-sans text-small tabular-nums text-slate-900">
                    {assessment.questionCount} Questions •{" "}
                    {assessment.durationMinutes} Minutes
                  </dd>
                </div>
              </dl>

              <ul className="flex list-disc flex-col gap-xs pl-md text-slate-600">
                <li className="font-sans text-small text-pretty">
                  Single attempt only — once started, the test cannot be
                  restarted.
                </li>
                <li className="font-sans text-small text-pretty">
                  Answers save automatically after every selection.
                </li>
                <li className="font-sans text-small text-pretty">
                  The test auto-submits at 00:00, after which you will proceed
                  to your 5-question paper theory sheet.
                </li>
              </ul>
            </Modal.Body>

            <Modal.Footer>
              <Modal.Close className="inline-flex h-11 items-center justify-center rounded border border-slate-border bg-surface px-lg font-sans text-button text-slate-900 transition-colors ease-state hover:bg-slate-canvas focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2 focus-visible:outline-none">
                Cancel
              </Modal.Close>
              <Modal.Close
                onClick={onBegin}
                className="inline-flex h-11 items-center justify-center rounded bg-academic-navy px-lg font-sans text-button text-on-academic-navy transition-colors ease-state hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Begin Test Now
              </Modal.Close>
            </Modal.Footer>
          </Modal.Panel>
        ) : null}
      </Modal.Content>
    </Modal.Root>
  );
}
