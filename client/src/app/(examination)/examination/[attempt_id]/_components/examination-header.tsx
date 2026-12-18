import { formatTime } from "./examination-utils";

type ExaminationHeaderProps = {
  remainingSeconds: number;
  subject: string;
  studentName: string;
  studentIdentifier: string;
};

export function ExaminationHeader({
  remainingSeconds,
  subject,
  studentName,
  studentIdentifier,
}: ExaminationHeaderProps) {
  return (
    <header className="z-10 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-md border-b border-slate-border/60 bg-surface px-md py-sm lg:px-xl">
      <h1 className="font-body text-body-strong text-slate-900">
        {subject}
      </h1>

      <div className="flex flex-wrap items-center gap-lg">
        <span
          role="timer"
          aria-label="Time remaining"
          className={[
            "inline-flex items-center rounded-pill px-md py-xs tabular-nums",
            remainingSeconds <= 5 * 60
              ? "bg-status-warning-bg text-status-warning"
              : "bg-navy-tint text-academic-navy",
          ].join(" ")}
        >
          <span className="font-caption text-caption-strong">
            {formatTime(remainingSeconds)} remaining
          </span>
        </span>

        <div className="flex items-center gap-sm">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-border bg-slate-canvas font-caption text-caption-strong text-academic-navy"
          >
            TA
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-caption text-caption-strong text-slate-900">
              {studentName}
            </span>
            <span className="font-small text-small tabular-nums text-slate-500">
              {studentIdentifier}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
