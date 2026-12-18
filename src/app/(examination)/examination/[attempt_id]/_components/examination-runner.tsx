"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppLoadingScreen } from "@/components/app-loading-screen";
import { Modal } from "@/components/modal";
import { useToast } from "@/components/toast";
import type {
  AnswerKey,
  ExamAttempt,
  SubmissionMethod,
  UpdateExamAttemptRequest,
} from "@/lib/examination/examination-types";
import { examinationService } from "@/lib/examination/examination-service";
import { ExaminationHeader } from "./examination-header";
import { QuestionNavigator } from "./question-navigator";
import { QuestionPanel } from "./question-panel";
import { SubmissionModal } from "./submission-modal";

export function ExaminationRunner({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const { error: showError, warning: showWarning } = useToast();
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [receiptCopied, setReceiptCopied] = useState(false);
  const [receiptCopyError, setReceiptCopyError] = useState(false);
  const submissionInFlight = useRef(false);
  const savingInFlight = useRef(false);
  const autoSubmissionTriggered = useRef(false);
  const serverClockOffset = useRef(0);
  const submitAttemptRef = useRef<
    (method: SubmissionMethod) => Promise<void>
  >(async () => undefined);

  useEffect(() => {
    let active = true;

    async function loadAttempt() {
      try {
        const result = await examinationService.getAttempt(attemptId);
        if (!active) return;
        if (!result) {
          setLoadError(
            "This test attempt has not been started. Return to the student lobby and start the assessment.",
          );
          setLoadState("error");
          return;
        }

        serverClockOffset.current = Date.now() - result.serverNow;
        setAttempt(result);
        setRemainingSeconds(
          result.status === "submitted"
            ? 0
            : Math.max(
                0,
                Math.ceil(
                  (result.expiresAt - result.serverNow) / 1000,
                ),
              ),
        );
        setIsSubmitOpen(result.status === "submitted");
        setLoadState("ready");
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load this test attempt.",
        );
        setLoadState("error");
      }
    }

    void loadAttempt();
    return () => {
      active = false;
    };
  }, [attemptId]);

  const submitAttempt = useCallback(
    async (method: SubmissionMethod) => {
      if (!attempt || attempt.submission || submissionInFlight.current) return;

      submissionInFlight.current = true;
      setIsSubmitting(true);
      try {
        const updated = await examinationService.submitAttempt(
          attemptId,
          method,
        );
        serverClockOffset.current = Date.now() - updated.serverNow;
        setAttempt(updated);
        setRemainingSeconds(0);
        setIsSubmitOpen(true);
      } catch (error) {
        showError(
          error instanceof Error
            ? error.message
            : "Unable to submit your test. Please try again.",
        );
      } finally {
        submissionInFlight.current = false;
        setIsSubmitting(false);
      }
    },
    [attempt, attemptId, showError],
  );
  useEffect(() => {
    submitAttemptRef.current = submitAttempt;
  }, [submitAttempt]);

  const attemptStatus = attempt?.status;
  const attemptExpiresAt = attempt?.expiresAt;

  useEffect(() => {
    if (attemptStatus !== "in_progress" || attemptExpiresAt === undefined) {
      return;
    }
    const expiresAt = attemptExpiresAt;

    function updateTimer() {
      const serverNow = Date.now() - serverClockOffset.current;
      const nextSeconds = Math.max(
        0,
        Math.ceil((expiresAt - serverNow) / 1000),
      );
      setRemainingSeconds(nextSeconds);

      if (nextSeconds === 0 && !autoSubmissionTriggered.current) {
        autoSubmissionTriggered.current = true;
        setIsSubmitOpen(true);
        void submitAttemptRef.current("Automatic Timer Submission");
      }
    }

    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timer);
  }, [attemptStatus, attemptExpiresAt]);

  useEffect(() => {
    if (attemptStatus !== "in_progress") return;

    function warnWhenLeavingTab() {
      if (document.visibilityState === "hidden") {
        showWarning(
          "Keep this test open in the active tab. Your answers are saved as you go.",
          { id: "examination-tab-switch", duration: 4500 },
        );
      }
    }

    document.addEventListener("visibilitychange", warnWhenLeavingTab);
    return () =>
      document.removeEventListener("visibilitychange", warnWhenLeavingTab);
  }, [attemptStatus, showWarning]);

  async function updateAttempt(update: UpdateExamAttemptRequest) {
    if (
      !attempt ||
      attempt.status !== "in_progress" ||
      remainingSeconds === 0 ||
      savingInFlight.current
    ) {
      return;
    }

    savingInFlight.current = true;
    setIsSaving(true);
    try {
      const updated = await examinationService.updateAttempt(attemptId, update);
      serverClockOffset.current = Date.now() - updated.serverNow;
      setAttempt(updated);
      if (updated.submission) {
        setRemainingSeconds(0);
        setIsSubmitOpen(true);
      }
    } catch (error) {
      showError(
        error instanceof Error
          ? error.message
          : "Unable to save your answer. Please try again.",
      );
    } finally {
      savingInFlight.current = false;
      setIsSaving(false);
    }
  }

  function selectAnswer(answer: AnswerKey | null) {
    const question = attempt?.questions[currentQuestion - 1];
    if (!question) return;
    void updateAttempt({
      type: "answer",
      questionNumber: question.number,
      answer,
    });
  }

  function toggleQuestionFlag() {
    const question = attempt?.questions[currentQuestion - 1];
    if (!question || !attempt) return;
    void updateAttempt({
      type: "flag",
      questionNumber: question.number,
      flagged: !attempt.flaggedQuestionNumbers.includes(question.number),
    });
  }

  async function copyReceiptReference() {
    const referenceId = attempt?.submission?.referenceId;
    if (!referenceId) return;

    try {
      await navigator.clipboard.writeText(referenceId);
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

  if (loadState === "loading") return <AppLoadingScreen />;

  if (loadState === "error" || !attempt) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-canvas px-md py-xl">
        <section
          role="alert"
          className="flex max-w-lg flex-col gap-md rounded-lg border border-slate-border bg-surface p-xl text-center shadow-elevation-1"
        >
          <h1 className="font-ui text-portal-title text-slate-900">
            Unable to open this test
          </h1>
          <p className="font-sans text-small text-slate-600">{loadError}</p>
          <Link
            href="/student/assessment-lobby"
            className="font-sans text-caption-strong text-academic-navy hover:text-slate-900"
          >
            Return to assessments
          </Link>
        </section>
      </main>
    );
  }

  const question = attempt.questions[currentQuestion - 1];
  if (!question) {
    return <AppLoadingScreen />;
  }
  const activeAttempt = attempt;

  const answeredQuestions = new Set(
    attempt.questions
      .filter((item) => Boolean(attempt.answers[item.id]))
      .map((item) => item.number),
  );
  const flaggedQuestions = new Set(attempt.flaggedQuestionNumbers);
  const unansweredQuestions = attempt.questions
    .map((item) => item.number)
    .filter((number) => !answeredQuestions.has(number));
  const isLocked = attempt.status === "submitted" || remainingSeconds === 0;

  function moveQuestion(step: number) {
    setCurrentQuestion((questionNumber) =>
      Math.min(
        activeAttempt.questions.length,
        Math.max(1, questionNumber + step),
      ),
    );
  }

  return (
    <Modal.Root
      open={isSubmitOpen}
      onOpenChange={(open) => {
        if (!open && (isSubmitting || (isLocked && !attempt.submission))) {
          return;
        }
        setIsSubmitOpen(open);
      }}
    >
      <div data-attempt-id={attemptId} className="flex h-full min-h-0 flex-col">
        <ExaminationHeader
          remainingSeconds={remainingSeconds}
          subject={attempt.subject}
          studentName={attempt.student.name}
          studentIdentifier={attempt.student.identifier}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-start gap-lg p-md lg:grid-cols-12 lg:p-xl">
            <QuestionPanel
              question={question}
              questionCount={attempt.questions.length}
              selectedAnswer={attempt.answers[question.id] ?? null}
              isFlagged={flaggedQuestions.has(question.number)}
              isLocked={isLocked}
              isSaving={isSaving}
              onSelectAnswer={selectAnswer}
              onToggleFlag={toggleQuestionFlag}
              onMoveQuestion={moveQuestion}
            />
            <QuestionNavigator
              currentQuestion={currentQuestion}
              questionCount={attempt.questions.length}
              answeredQuestions={answeredQuestions}
              flaggedQuestions={flaggedQuestions}
              isSubmitted={attempt.status === "submitted" || isLocked}
              isSaving={isSaving}
              onSelectQuestion={setCurrentQuestion}
              onReviewSubmission={() => setIsSubmitOpen(true)}
            />
          </div>
        </main>
      </div>

      <SubmissionModal
        attempt={attempt}
        isSubmitting={isSubmitting}
        isSaving={isSaving}
        answeredCount={answeredQuestions.size}
        questionCount={attempt.questions.length}
        unansweredQuestions={unansweredQuestions}
        isExpired={remainingSeconds === 0}
        receiptCopied={receiptCopied}
        receiptCopyError={receiptCopyError}
        onCopyReceiptReference={copyReceiptReference}
        onConfirmSubmission={() =>
          void submitAttempt("Manual Student Submission")
        }
        onReturnToAssessments={returnToAssessments}
      />
    </Modal.Root>
  );
}
