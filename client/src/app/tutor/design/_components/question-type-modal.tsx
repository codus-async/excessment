"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";

type QuestionType = "objective" | "theory";

function QuestionTypeCard({
  type,
  selected,
  onSelect,
}: {
  type: QuestionType;
  selected: boolean;
  onSelect: (type: QuestionType) => void;
}) {
  const isObjective = type === "objective";
  const title = isObjective ? "Objective" : "Theory";

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(type)}
      className={[
        "flex cursor-pointer flex-col gap-sm rounded-md p-md text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2",
        selected
          ? "border-2 border-academic-navy bg-academic-navy/[0.04]"
          : "border border-slate-border bg-surface hover:bg-slate-canvas",
      ].join(" ")}
    >
      <div className="flex items-center justify-between gap-sm">
        <span
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
            isObjective
              ? "bg-academic-navy text-on-academic-navy"
              : "bg-slate-canvas text-slate-700",
          ].join(" ")}
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
          >
            {isObjective ? (
              <path
                d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            ) : (
              <path
                d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            )}
          </svg>
        </span>
        <svg
          aria-hidden="true"
          className={[
            "h-5 w-5",
            selected ? "text-academic-navy" : "text-slate-400",
          ].join(" ")}
          fill="none"
          viewBox="0 0 24 24"
        >
          {selected ? (
            <>
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="12" cy="12" r="4" fill="currentColor" />
            </>
          ) : (
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="2"
            />
          )}
        </svg>
      </div>

      <div className="flex flex-col gap-xxs">
        <span className="font-question text-body-strong font-semibold text-slate-900">
          {title}
        </span>
        <p className="font-small text-small text-slate-600">
          {isObjective
            ? "Multiple-choice questions (A–D) with verified answer keys."
            : "Upload a PDF or Word (.docx) question sheet for paper grading."}
        </p>
      </div>

      <span
        className={[
          "inline-flex self-start items-center rounded-pill px-sm py-xxs font-micro text-micro",
          isObjective
            ? "bg-slate-canvas text-slate-700"
            : "bg-status-warning-bg text-status-warning",
        ].join(" ")}
      >
        {isObjective ? "Auto-Graded" : "Document Upload"}
      </span>
    </button>
  );
}

export function QuestionTypeModal() {
  const [selectedType, setSelectedType] =
    useState<QuestionType>("objective");
  const router = useRouter();

  return (
    <Modal.Root>
      <Modal.Trigger className="inline-flex h-9 items-center gap-xs rounded-md bg-academic-navy px-md font-chip text-chip text-on-academic-navy shadow-sm transition-colors duration-state-change ease-state-change hover:bg-academic-navy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2">
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M4 5h16v14H4zM8 5v14M12 9h4M12 13h4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
        Questions
      </Modal.Trigger>

      <Modal.Content className="z-50">
        <Modal.Overlay className="!bg-slate-900/40 backdrop-blur-[1px]" />
        <Modal.Panel className="!max-w-[540px] !gap-0 !overflow-hidden !rounded-md !p-0 shadow-lg">
          <Modal.Header className="!flex-row items-start justify-between gap-md border-b border-slate-border/60 px-lg py-md">
            <div className="flex flex-col gap-xxs">
              <Modal.Title className="!font-question !text-lg font-semibold">
                Create Questions
              </Modal.Title>
              <Modal.Description className="!text-slate-600">
                Choose whether to create Objective or Theory questions.
              </Modal.Description>
            </div>
            <Modal.CloseButton className="mt-0" />
          </Modal.Header>

          <Modal.Body className="!grid grid-cols-1 gap-md p-lg sm:grid-cols-2">
            <QuestionTypeCard
              type="objective"
              selected={selectedType === "objective"}
              onSelect={setSelectedType}
            />
            <QuestionTypeCard
              type="theory"
              selected={selectedType === "theory"}
              onSelect={setSelectedType}
            />
          </Modal.Body>

          <Modal.Footer className="!w-full !border-t border-slate-border/60 bg-slate-canvas/50 !px-lg !pb-md !pt-md">
            <Modal.Close className="inline-flex h-9 items-center justify-center rounded-md border border-slate-border bg-surface px-md font-chip text-chip text-slate-900 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas">
              Cancel
            </Modal.Close>
            <Modal.Close
              onClick={() => {
                router.push(
                  selectedType === "objective"
                    ? "/tutor/design/objective"
                    : "/tutor/design/theory",
                );
              }}
              className="inline-flex h-9 items-center gap-xs rounded-md bg-academic-navy px-md font-chip text-chip text-on-academic-navy shadow-sm transition-colors duration-state-change ease-state-change hover:bg-academic-navy/90"
            >
              Continue
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 12h14m-6-6 6 6-6 6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </Modal.Close>
          </Modal.Footer>
        </Modal.Panel>
      </Modal.Content>
    </Modal.Root>
  );
}
