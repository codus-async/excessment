"use client";

import { useRef, useState } from "react";

export function PassageEditor() {
  const passageRef = useRef<HTMLDivElement>(null);
  const gapCount = useRef(3);
  const [passageType, setPassageType] = useState("register");

  function insertGap() {
    const passage = passageRef.current;
    if (!passage) return;

    gapCount.current += 1;
    const badge = document.createElement("span");
    badge.className =
      "ml-1 rounded bg-navy-tint px-xs py-xxs font-code text-micro tabular-nums text-academic-navy";
    badge.textContent = `[${gapCount.current}]`;
    passage.append(document.createTextNode(" "), badge);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-sm border-b border-slate-border/60 bg-slate-canvas/60 px-md py-sm">
        <div className="flex items-center gap-sm">
          <span className="font-caption text-caption-strong text-slate-900">
            Passage
          </span>
          <label className="sr-only" htmlFor="passage-type">
            Passage Type
          </label>
          <select
            id="passage-type"
            value={passageType}
            onChange={(event) => setPassageType(event.target.value)}
            className="h-8 rounded-md border border-slate-border bg-surface pl-sm pr-8 font-chip text-chip text-slate-900 focus:border-academic-navy focus:ring-academic-navy"
          >
            <option value="register">Register (Gaps)</option>
            <option value="comprehension">Comprehension</option>
          </select>
        </div>

        <button
          type="button"
          onClick={insertGap}
          className="inline-flex h-8 items-center gap-xxs rounded-md border border-slate-border bg-surface px-sm font-chip text-chip text-slate-900 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas"
        >
          <svg
            aria-hidden="true"
            className="h-[15px] w-[15px] text-academic-navy"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
            />
          </svg>
          Insert Gap
        </button>
      </div>

      <div className="border-b border-slate-border/60 p-md">
        <div
          ref={passageRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Shared passage text"
          className="min-h-[72px] rounded-md border border-slate-border bg-surface p-sm font-small leading-relaxed text-slate-900 focus:border-academic-navy focus:outline-none focus:ring-1 focus:ring-academic-navy"
        >
          Before the planting season begins, the{" "}
          <span className="rounded bg-navy-tint px-xs py-xxs font-code text-micro tabular-nums text-academic-navy">
            [1]
          </span>{" "}
          inspects the soil moisture and clears the irrigation{" "}
          <span className="rounded bg-navy-tint px-xs py-xxs font-code text-micro tabular-nums text-academic-navy">
            [2]
          </span>{" "}
          to prevent waterlogging during heavy{" "}
          <span className="rounded bg-navy-tint px-xs py-xxs font-code text-micro tabular-nums text-academic-navy">
            [3]
          </span>
          .
        </div>
      </div>
    </>
  );
}
