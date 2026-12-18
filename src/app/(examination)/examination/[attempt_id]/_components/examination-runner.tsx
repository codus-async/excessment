"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";
import {
  initialDurationSeconds,
  previouslyAnswered,
  questionCount,
  receiptReferenceId,
} from "./examination-data";
import type { AnswerKey, SubmissionMethod } from "./examination-data";
import { ExaminationHeader } from "./examination-header";
import { QuestionNavigator } from "./question-navigator";
import { QuestionPanel } from "./question-panel";
import { SubmissionModal } from "./submission-modal";

export function ExaminationRunner({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [remainingSeconds, setRemainingSeconds] = useState(
    initialDurationSeconds,
  );
  const [currentQuestion, setCurrentQuestion] = useState(7);
  const [selectedAnswer, setSelectedAnswer] = useState<AnswerKey | null>("B");
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<Date | null>(null);
  const [submissionMethod, setSubmissionMethod] = useState<SubmissionMethod>(
    "Manual Student Submission",
  );
  const [receiptCopied, setReceiptCopied] = useState(false);
  const [receiptCopyError, setReceiptCopyError] = useState(false);

  useEffect(() => {
    if (isSubmitted || remainingSeconds === 0) return;

    const timer = window.setTimeout(() => {
      const nextSeconds = remainingSeconds - 1;
      setRemainingSeconds(nextSeconds);
      if (nextSeconds === 0) {
        setSubmittedAt(new Date());
        setSubmissionMethod("Automatic Timer Submission");
        setIsSubmitted(true);
        setIsSubmitOpen(true);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isSubmitted, remainingSeconds]);

  const answeredQuestions = new Set([
    ...previouslyAnswered,
    ...(selectedAnswer ? [7] : []),
  ]);
  const unansweredQuestions = Array.from(
    { length: questionCount },
    (_, index) => index + 1,
  ).filter((questionNumber) => !answeredQuestions.has(questionNumber));

  function moveQuestion(step: number) {
    setCurrentQuestion((questionNumber) =>
      Math.min(questionCount, Math.max(1, questionNumber + step)),
    );
  }

  async function confirmSubmission() {
    setIsSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    setSubmittedAt(new Date());
    setSubmissionMethod("Manual Student Submission");
    setIsSubmitted(true);
    setIsSubmitting(false);
  }

  async function copyReceiptReference() {
    try {
      await navigator.clipboard.writeText(receiptReferenceId);
      setReceiptCopyError(false);
      setReceiptCopied(true);
    } catch (error) {
      console.error("Unable to copy receipt reference ID.", error);
      setReceiptCopied(false);
      setReceiptCopyError(true);
    }
  }

  function returnToAssessments() {
    router.push("/student/assessment-lobby");
  }

  return (
    <Modal.Root open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
      <div data-attempt-id={attemptId} className="flex h-full min-h-0 flex-col">
        <ExaminationHeader remainingSeconds={remainingSeconds} />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-start gap-lg p-md lg:grid-cols-12 lg:p-xl">
            <QuestionPanel
              currentQuestion={currentQuestion}
              selectedAnswer={selectedAnswer}
              isSubmitted={isSubmitted}
              onSelectAnswer={setSelectedAnswer}
              onMoveQuestion={moveQuestion}
            />
            <QuestionNavigator
              currentQuestion={currentQuestion}
              questionCount={questionCount}
              answeredQuestions={answeredQuestions}
              isSubmitted={isSubmitted}
              onSelectQuestion={setCurrentQuestion}
              onReviewSubmission={() => setIsSubmitOpen(true)}
            />
          </div>
        </main>
      </div>

      <SubmissionModal
        isSubmitted={isSubmitted}
        isSubmitting={isSubmitting}
        answeredCount={answeredQuestions.size}
        unansweredQuestions={unansweredQuestions}
        submissionMethod={submissionMethod}
        submittedAt={submittedAt}
        receiptCopied={receiptCopied}
        receiptCopyError={receiptCopyError}
        onCopyReceiptReference={copyReceiptReference}
        onConfirmSubmission={confirmSubmission}
        onReturnToAssessments={returnToAssessments}
      />
    </Modal.Root>
  );
}
