"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import { SpinnerIcon } from "@/components/spinner-icon";
import { uploadService } from "@/lib/uploads/upload-service";
import type {
  ObjectiveQuestion,
  ObjectiveQuestionField,
} from "../_data";

type Props = {
  question: ObjectiveQuestion;
  index: number;
  onChange: (field: ObjectiveQuestionField, value: string) => void;
};

const optionInputClass =
  "h-9 w-full shrink-0 rounded-md border border-slate-border bg-surface px-sm font-small text-small text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy lg:w-[140px]";

function renderRichQuestion(question: ObjectiveQuestion) {
  const underline = question.underlineText;
  const underlineIndex = question.text.indexOf(underline);

  if (!underline || underlineIndex < 0) return question.text;

  return (
    <>
      {question.text.slice(0, underlineIndex)}
      <u className="font-medium decoration-2 decoration-academic-navy underline-offset-2">
        {underline}
      </u>
      {question.text.slice(underlineIndex + underline.length)}
    </>
  );
}

export function ObjectiveQuestionRow({ question, index, onChange }: Props) {
  const { error: showError } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const number = index + 1;
  const filled = [
    question.text,
    question.gapPrompt,
    question.imageUrl,
    question.imageName,
    question.correctAnswer,
    question.option2,
    question.option3,
    question.option4,
  ].some(Boolean);

  async function uploadFile(file: File) {
    setIsUploading(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      onChange("imageUrl", uploaded.url);
      onChange("imageName", file.name);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-xs px-md py-sm transition-colors duration-state-change ease-state-change hover:bg-slate-canvas/40 lg:flex-row lg:items-center">
      <span
        className={[
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-caption text-caption-strong tabular-nums",
          filled
            ? "bg-academic-navy/10 text-academic-navy"
            : "bg-slate-canvas text-slate-700",
        ].join(" ")}
      >
        {number}
      </span>

      {question.mode === "gap" ? (
        <div className="flex h-9 min-w-[200px] flex-1 items-center gap-sm rounded-md border border-slate-border bg-slate-canvas/40 px-sm focus-within:border-academic-navy focus-within:ring-1 focus-within:ring-academic-navy">
          <span className="shrink-0 rounded bg-navy-tint px-xs py-xxs font-code text-micro tabular-nums text-academic-navy">
            [{number}]
          </span>
          <input
            type="text"
            aria-label={`Gap ${number} prompt`}
            value={question.gapPrompt}
            onChange={(event) => onChange("gapPrompt", event.target.value)}
            placeholder={`Optional instruction for gap ${number}...`}
            className="w-full border-0 bg-transparent p-0 font-small text-small text-slate-900 placeholder:text-slate-400 focus:ring-0"
          />
        </div>
      ) : question.mode === "rich" ? (
        <div className="flex h-9 min-w-[200px] flex-1 items-center overflow-hidden rounded-md border border-slate-border bg-surface focus-within:border-academic-navy focus-within:ring-1 focus-within:ring-academic-navy">
          <div
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={`Question ${number}`}
            onInput={(event) =>
              onChange("text", event.currentTarget.innerText)
            }
            className="flex-1 overflow-x-auto whitespace-nowrap px-sm font-small text-small text-slate-900 focus:outline-none"
          >
            {renderRichQuestion(question)}
          </div>
          <button
            type="button"
            title="Underline selected word"
            aria-label={`Underline selected word in Question ${number}`}
            onMouseDown={(event) => {
              event.preventDefault();
              document.execCommand("underline");
            }}
            className="flex h-full w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-academic-navy"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M7 4v6a5 5 0 0 0 10 0V4M5 20h14"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        </div>
      ) : (
        <input
          type="text"
          aria-label={`Question ${number}`}
          value={question.text}
          onChange={(event) => onChange("text", event.target.value)}
          placeholder="Enter question text..."
          className="h-9 min-w-[200px] flex-1 rounded-md border border-slate-border bg-surface px-sm font-small text-small text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy"
        />
      )}

      {question.mode === "standard" ? (
        <label
          aria-busy={isUploading}
          className={[
            "flex h-9 w-[96px] shrink-0 cursor-pointer items-center justify-center gap-xxs rounded-md border px-xs text-slate-700 transition-colors duration-state-change ease-state-change",
            question.imageUrl || question.imageName
              ? "border-academic-navy/50 bg-navy-tint text-academic-navy"
              : "border-slate-border bg-slate-canvas/60 hover:border-academic-navy hover:bg-academic-navy/[0.04]",
            isUploading ? "pointer-events-none opacity-70" : "",
          ].join(" ")}
        >
          <input
            type="file"
            accept="image/*"
            aria-label={`Upload image for Question ${number}`}
            disabled={isUploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadFile(file);
              event.target.value = "";
            }}
            className="sr-only"
          />
          {isUploading ? (
            <SpinnerIcon />
          ) : (
            <svg
              aria-hidden="true"
              className={[
                "h-4 w-4 shrink-0",
                question.imageUrl || question.imageName ? "" : "text-slate-500",
              ].join(" ")}
              fill="none"
              viewBox="0 0 24 24"
            >
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
              <path
                d="m21 15-5-5L5 21"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          )}
          <span className="truncate font-small text-small">
            {isUploading
              ? "Uploading…"
              : question.imageName || (question.imageUrl ? "Image" : "Image")}
          </span>
        </label>
      ) : null}

      <input
        type="text"
        aria-label={`Question ${number} Correct Answer`}
        value={question.correctAnswer}
        onChange={(event) => onChange("correctAnswer", event.target.value)}
        placeholder="Correct answer"
        className="h-9 w-full shrink-0 rounded-md border border-status-success/60 bg-status-success-bg/40 px-sm font-small text-small text-slate-900 placeholder:text-slate-500 focus:border-status-success focus:ring-status-success lg:w-[156px]"
      />
      <input
        type="text"
        aria-label={`Question ${number} Option 2`}
        value={question.option2}
        onChange={(event) => onChange("option2", event.target.value)}
        placeholder="Option 2"
        className={optionInputClass}
      />
      <input
        type="text"
        aria-label={`Question ${number} Option 3`}
        value={question.option3}
        onChange={(event) => onChange("option3", event.target.value)}
        placeholder="Option 3"
        className={optionInputClass}
      />
      <input
        type="text"
        aria-label={`Question ${number} Option 4`}
        value={question.option4}
        onChange={(event) => onChange("option4", event.target.value)}
        placeholder="Option 4"
        className={optionInputClass}
      />
    </div>
  );
}
