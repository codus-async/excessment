import type {
  TheoryQuestion,
  TheoryQuestionField,
  TheoryQuestionPath,
} from "../_data";
import { TheoryImagePicker } from "./theory-image-picker";

type Props = {
  question: TheoryQuestion;
  index: number;
  onChangeNode: (
    path: TheoryQuestionPath,
    field: TheoryQuestionField,
    value: string,
  ) => void;
  onAddSubQuestion: (rootId: string) => void;
  onAddNestedQuestion: (rootId: string, subQuestionId: string) => void;
  onRemoveNode: (path: TheoryQuestionPath) => void;
};

const romanLabels = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];

function subQuestionLabel(index: number) {
  return index < 26 ? String.fromCharCode(97 + index) : String(index + 1);
}

function nestedQuestionLabel(index: number) {
  return romanLabels[index] ?? String(index + 1);
}

function SubButton({
  label,
  ariaLabel,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className="inline-flex h-8 shrink-0 items-center gap-xxs rounded-md px-xs font-chip text-chip text-slate-600 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-academic-navy sm:px-sm"
    >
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
      {label}
    </button>
  );
}

function RemoveButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors duration-state-change ease-state-change hover:bg-status-error-bg hover:text-status-error"
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
    </button>
  );
}

export function TheoryQuestionCard({
  question,
  index,
  onChangeNode,
  onAddSubQuestion,
  onAddNestedQuestion,
  onRemoveNode,
}: Props) {
  const questionNumber = index + 1;
  const firstQuestion = index === 0;

  return (
    <article
      className={[
        "flex flex-col",
        firstQuestion ? "gap-md p-lg" : "gap-sm px-lg py-md",
      ].join(" ")}
    >
      <div className="flex items-start gap-sm">
        <span
          className={[
            "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-caption text-caption-strong tabular-nums",
            firstQuestion
              ? "bg-academic-navy text-on-academic-navy"
              : "bg-slate-canvas text-slate-700",
          ].join(" ")}
        >
          {questionNumber}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-xs">
          <div className="flex min-w-0 flex-wrap items-center gap-xs">
            <input
              type="text"
              aria-label={`Question ${questionNumber}`}
              value={question.text}
              onChange={(event) =>
                onChangeNode(
                  { rootId: question.id },
                  "text",
                  event.target.value,
                )
              }
              placeholder="Enter main theory question..."
              className="h-9 min-w-[120px] flex-1 rounded-md border border-slate-border bg-surface px-sm font-small text-small text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy"
            />
            <div className="flex shrink-0 items-center gap-xxs">
              <TheoryImagePicker
                ariaLabel={`Attach image to Question ${questionNumber}`}
                imageUrl={question.imageUrl}
                imageName={question.imageName}
                onImageChange={(imageUrl, imageName) => {
                  onChangeNode(
                    { rootId: question.id },
                    "imageUrl",
                    imageUrl,
                  );
                  onChangeNode(
                    { rootId: question.id },
                    "imageName",
                    imageName,
                  );
                }}
              />
              <SubButton
                label="Sub"
                ariaLabel={`Add sub-question to Question ${questionNumber}`}
                onClick={() => onAddSubQuestion(question.id)}
              />
            </div>
          </div>
        </div>
      </div>

      {question.subQuestions.length > 0 ? (
        <div className="ml-4 flex flex-col gap-md border-l border-slate-border pl-md sm:ml-9">
          {question.subQuestions.map((subQuestion, subIndex) => {
            const letter = subQuestionLabel(subIndex);
            const subPath = {
              rootId: question.id,
              subQuestionId: subQuestion.id,
            };

            return (
              <div
                key={subQuestion.id}
                className="flex flex-col gap-sm"
              >
                <div className="flex items-start gap-sm">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-navy-tint font-caption text-caption-strong text-academic-navy">
                    {letter}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-xs">
                    {subQuestion.multiline ? (
                      <textarea
                        rows={2}
                        aria-label={`Question ${questionNumber}${letter}`}
                        value={subQuestion.text}
                        onChange={(event) =>
                          onChangeNode(
                            subPath,
                            "text",
                            event.target.value,
                          )
                        }
                        placeholder={`Enter sub-question (${letter})...`}
                        className="min-h-9 w-full resize-none rounded-md border border-slate-border bg-surface px-sm py-xs font-small leading-snug text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy"
                      />
                    ) : (
                      <input
                        type="text"
                        aria-label={`Question ${questionNumber}${letter}`}
                        value={subQuestion.text}
                        onChange={(event) =>
                          onChangeNode(
                            subPath,
                            "text",
                            event.target.value,
                          )
                        }
                        placeholder={`Enter sub-question (${letter})...`}
                        className="h-9 min-w-0 w-full rounded-md border border-slate-border bg-surface px-sm font-small text-small text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy"
                      />
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-xxs">
                    <TheoryImagePicker
                      ariaLabel={`Attach image to Question ${questionNumber}${letter}`}
                      imageUrl={subQuestion.imageUrl}
                      imageName={subQuestion.imageName}
                      onImageChange={(imageUrl, imageName) => {
                        onChangeNode(subPath, "imageUrl", imageUrl);
                        onChangeNode(subPath, "imageName", imageName);
                      }}
                    />
                    <SubButton
                      label="Sub"
                      ariaLabel={`Add nested sub-question to Question ${questionNumber}${letter}`}
                      onClick={() =>
                        onAddNestedQuestion(question.id, subQuestion.id)
                      }
                    />
                    <RemoveButton
                      label={`Remove sub-question ${letter}`}
                      onClick={() => onRemoveNode(subPath)}
                    />
                  </div>
                </div>

                {subQuestion.nestedQuestions.length > 0 ? (
                  <div className="ml-3 flex flex-col gap-xs border-l border-slate-border/70 pl-md sm:ml-8">
                    {subQuestion.nestedQuestions.map(
                      (nestedQuestion, nestedIndex) => {
                        const roman = nestedQuestionLabel(nestedIndex);
                        const nestedPath = {
                          ...subPath,
                          nestedQuestionId: nestedQuestion.id,
                        };

                        return (
                          <div
                            key={nestedQuestion.id}
                            className="flex items-center gap-sm"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-canvas font-small font-medium text-small text-slate-600">
                              {roman}
                            </span>
                            <input
                              type="text"
                              aria-label={`Question ${questionNumber}${letter}(${roman})`}
                              value={nestedQuestion.text}
                              onChange={(event) =>
                                onChangeNode(
                                  nestedPath,
                                  "text",
                                  event.target.value,
                                )
                              }
                              placeholder={`Enter sub-question (${roman})...`}
                              className="h-9 min-w-0 flex-1 rounded-md border border-slate-border bg-surface px-sm font-small text-small text-slate-900 placeholder:text-slate-400 focus:border-academic-navy focus:ring-academic-navy"
                            />
                            <TheoryImagePicker
                              ariaLabel={`Attach image to Question ${questionNumber}${letter}(${roman})`}
                              imageUrl={nestedQuestion.imageUrl}
                              imageName={nestedQuestion.imageName}
                              onImageChange={(imageUrl, imageName) => {
                                onChangeNode(
                                  nestedPath,
                                  "imageUrl",
                                  imageUrl,
                                );
                                onChangeNode(
                                  nestedPath,
                                  "imageName",
                                  imageName,
                                );
                              }}
                            />
                            <RemoveButton
                              label={`Remove sub-question ${roman}`}
                              onClick={() => onRemoveNode(nestedPath)}
                            />
                          </div>
                        );
                      },
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </article>
  );
}
