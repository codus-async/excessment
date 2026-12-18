import Link from "next/link";

type UnpublishedResultsProps = {
  term: string;
};

export function UnpublishedResults({ term }: UnpublishedResultsProps) {
  return (
    <article className="flex w-full flex-col items-center gap-md rounded-md border border-dashed border-slate-border bg-surface p-lg text-center shadow-sm sm:p-xxl">
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-canvas text-academic-navy"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
          <path
            d="M12 7v5l3 2m5-2a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col items-center gap-xs">
        <h2 className="font-sans text-body-strong text-slate-900">
          {term} results are not yet published
        </h2>
        <p className="max-w-prose font-sans text-small text-slate-600">
          Your official term report will appear here once all subject scores are
          verified and released by the Academic Office.
        </p>
      </div>
      <Link
        href="/student/assessment-lobby"
        className="inline-flex h-10 items-center justify-center gap-xs rounded-md border border-slate-border bg-surface px-lg font-sans text-chip text-slate-900 transition-colors hover:bg-slate-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="h-4 w-4"
        >
          <path
            d="M15.5 10H4.5m0 0 4 4m-4-4 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Return to Assessment Lobby
      </Link>
    </article>
  );
}
