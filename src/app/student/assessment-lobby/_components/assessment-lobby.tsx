"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppLoadingScreen } from "@/components/app-loading-screen";
import { useToast } from "@/components/toast";
import type { ExamAttempt } from "@/lib/examination/examination-types";
import { examinationService } from "@/lib/examination/examination-service";
import type {
  ActiveAssessment,
  AssessmentBlock,
  AssessmentStatus,
  StudentSummary,
} from "../_data";
import { VerifyModal } from "./verify-modal";

type NextSession = {
  title: string;
  blocks: AssessmentBlock[];
};

export type AssessmentLobbyProps = {
  student: StudentSummary;
  schedule: AssessmentBlock[];
  active: ActiveAssessment | null;
  nextSession: NextSession;
};

const statusPills: Record<
  Exclude<AssessmentStatus, "active">,
  { label: string; className: string }
> = {
  submitted: {
    label: "Submitted",
    className:
      "border-status-success-border bg-status-success-bg text-status-success",
  },
  missed: {
    label: "Missed",
    className:
      "border-status-error-border bg-status-error-bg text-status-error",
  },
  locked: {
    label: "Locked",
    className: "border-slate-border bg-slate-canvas text-slate-600",
  },
  scheduled: {
    label: "Scheduled",
    className: "border-slate-border bg-slate-canvas text-slate-600",
  },
};

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function ClosingCountdown({ initialSeconds }: { initialSeconds: number }) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    if (initialSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [initialSeconds]);

  return (
    <span className="font-sans text-caption-strong text-academic-navy tabular-nums">
      {remaining > 0 ? `Closes in ${formatClock(remaining)}` : "Window closed"}
    </span>
  );
}

function EmptyStateIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[22px] w-[22px]"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M7.5 3.5V6.5M16.5 3.5V6.5M3.5 10h17" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}

export function AssessmentLobby({
  student,
  schedule,
  active,
  nextSession,
}: AssessmentLobbyProps) {
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [isTestLoading, setIsTestLoading] = useState(false);
  const [isAttemptStatusLoading, setIsAttemptStatusLoading] = useState(true);
  const [existingAttempt, setExistingAttempt] = useState<ExamAttempt | null>(
    null,
  );
  const router = useRouter();
  const { error: showError } = useToast();

  const isTestDay = schedule.length > 0;
  const activeBlock = active
    ? schedule.find((block) => block.id === active.blockId)
    : undefined;
  const attemptId = activeBlock
    ? `${activeBlock.code.toLowerCase()}-week-3`
    : null;
  const nextSessionCodes = nextSession.blocks
    .map((block) => block.code)
    .join(", ");

  useEffect(() => {
    let activeEffect = true;

    async function loadExistingAttempt() {
      if (!attemptId) {
        setIsAttemptStatusLoading(false);
        return;
      }

      try {
        const result = await examinationService.getAttempt(attemptId);
        if (activeEffect) setExistingAttempt(result);
      } catch (error) {
        if (activeEffect) {
          showError(
            error instanceof Error
              ? error.message
              : "Unable to check the current test attempt.",
          );
        }
      } finally {
        if (activeEffect) setIsAttemptStatusLoading(false);
      }
    }

    void loadExistingAttempt();
    return () => {
      activeEffect = false;
    };
  }, [attemptId, showError]);

  async function handleBeginTest() {
    if (!activeBlock || !attemptId) return;

    setVerifyOpen(false);
    setIsTestLoading(true);
    try {
      await examinationService.startAttempt(attemptId);
      router.push(`/examination/${attemptId}`);
    } catch (error) {
      showError(
        error instanceof Error
          ? error.message
          : "Unable to start the test. Please try again.",
      );
      setIsTestLoading(false);
      setVerifyOpen(true);
    }
  }

  if (isTestLoading) {
    return <AppLoadingScreen />;
  }

  return (
    <>
      <section
        aria-labelledby="assessments-title"
        className="flex flex-col gap-lg"
      >
        <div className="flex flex-col gap-xxs">
          <h1
            id="assessments-title"
            className="font-ui text-portal-title text-slate-900 text-balance"
          >
            Assessments
          </h1>
          <p className="font-sans text-small text-slate-500 text-pretty">
            {isTestDay
              ? "Complete five timed online objective tests, followed by paper-based theory assessments."
              : "Weekly assessments are administered on Fridays across sequential timed blocks."}
          </p>
        </div>

        {isTestDay ? (
          <ol
            aria-label="Today's assessment schedule"
            className="grid list-none grid-cols-1 gap-md md:grid-cols-2"
          >
            {schedule.map((block) => {
              const isCurrentBlock = activeBlock?.id === block.id;
              const attemptWasSubmitted =
                isCurrentBlock && existingAttempt?.status === "submitted";
              const isActive =
                block.status === "active" &&
                active &&
                isCurrentBlock &&
                !attemptWasSubmitted;

              if (isActive) {
                return (
                  <li key={block.id} className="md:col-span-2">
                    <article className="flex h-full flex-wrap items-center justify-between gap-md rounded-md border-2 border-academic-navy bg-surface p-lg shadow-md">
                      <div className="flex flex-col gap-xs">
                        <span className="font-sans text-caption-strong text-academic-navy tabular-nums">
                          {String(block.position).padStart(2, "0")} •{" "}
                          {block.startsAt} – {block.endsAt}
                        </span>
                        <h2 className="font-sans text-title text-slate-900">
                          {block.subject} ({block.code})
                        </h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-md">
                        <ClosingCountdown
                          initialSeconds={active.closesInSeconds}
                        />
                        <button
                          type="button"
                          disabled={isAttemptStatusLoading}
                          onClick={() => {
                            if (
                              existingAttempt?.status === "in_progress" &&
                              attemptId
                            ) {
                              router.push(`/examination/${attemptId}`);
                              return;
                            }
                            setVerifyOpen(true);
                          }}
                          className="inline-flex h-10 items-center justify-center gap-xs rounded-md bg-academic-navy px-lg font-sans text-button text-on-academic-navy transition-colors ease-state hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isAttemptStatusLoading
                            ? "Checking test..."
                            : existingAttempt?.status === "in_progress"
                              ? "Resume Objective Test"
                              : "Start Objective Test"}
                        </button>
                      </div>
                    </article>
                  </li>
                );
              }

              const pill =
                block.status === "active"
                  ? attemptWasSubmitted
                    ? statusPills.submitted
                    : {
                        label: "Live",
                        className:
                          "border-slate-border-strong bg-navy-tint text-academic-navy",
                      }
                  : statusPills[block.status];

              return (
                <li key={block.id}>
                  <article
                    className={[
                      "flex h-full items-start justify-between gap-md rounded-md border bg-surface p-lg shadow-sm transition-colors ease-state",
                      block.status === "missed"
                        ? "border-status-error-border"
                        : "border-slate-border/80 hover:border-slate-border",
                    ].join(" ")}
                  >
                    <div className="flex flex-col gap-xs">
                      <span className="font-sans text-small text-slate-500 tabular-nums">
                        {String(block.position).padStart(2, "0")} •{" "}
                        {block.startsAt} – {block.endsAt}
                      </span>
                      <h2 className="font-sans text-body-strong text-slate-900">
                        {block.subject} ({block.code})
                      </h2>
                    </div>

                    <span
                      className={[
                        "inline-flex shrink-0 items-center rounded-pill border px-sm py-xxs",
                        pill.className,
                      ].join(" ")}
                    >
                      <span className="font-sans text-micro">{pill.label}</span>
                    </span>
                  </article>
                </li>
              );
            })}
          </ol>
        ) : (
          <article className="flex w-full flex-col items-center gap-sm rounded-md border border-dashed border-slate-border bg-surface p-xxl text-center shadow-sm">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-canvas text-academic-navy"
            >
              <EmptyStateIcon />
            </div>
            <h2 className="font-sans text-body-strong text-slate-900">
              No assessments scheduled for today
            </h2>
            <p className="max-w-prose font-sans text-small text-slate-600 text-pretty">
              Your next session is {nextSession.title} ({nextSessionCodes}).
            </p>
          </article>
        )}
      </section>

      {!isTestDay ? (
        <section
          aria-labelledby="upcoming-title"
          className="flex flex-col gap-md"
        >
          <h2
            id="upcoming-title"
            className="font-sans text-body-strong text-slate-900"
          >
            Upcoming — {nextSession.title}
          </h2>

          <ul className="grid list-none grid-cols-1 gap-md md:grid-cols-2">
            {nextSession.blocks.map((block) => (
              <li key={block.id}>
                <article className="flex h-full items-start justify-between gap-md rounded-md border border-slate-border/80 bg-surface p-lg shadow-sm">
                  <div className="flex flex-col gap-xs">
                    <span className="font-sans text-small text-slate-500 tabular-nums">
                      {String(block.position).padStart(2, "0")} •{" "}
                      {block.startsAt} – {block.endsAt}
                    </span>
                    <h3 className="font-sans text-body-strong text-slate-900">
                      {block.subject} ({block.code})
                    </h3>
                  </div>

                  <span className="inline-flex shrink-0 items-center rounded-pill border border-slate-border bg-slate-canvas px-sm py-xxs text-slate-600">
                    <span className="font-sans text-micro">Scheduled</span>
                  </span>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {isTestDay && existingAttempt?.status !== "submitted" ? (
        <VerifyModal
          open={verifyOpen && Boolean(activeBlock)}
          student={student}
          assessment={active}
          block={activeBlock}
          onClose={() => setVerifyOpen(false)}
          onBegin={() => void handleBeginTest()}
        />
      ) : null}
    </>
  );
}
