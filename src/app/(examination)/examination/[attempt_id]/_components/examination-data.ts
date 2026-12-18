export type AnswerKey = "A" | "B" | "C" | "D";

export type SubmissionMethod =
  | "Manual Student Submission"
  | "Automatic Timer Submission";

export const questionCount = 20;
export const initialDurationSeconds = 30 * 60;
export const previouslyAnswered = [
  1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 16, 17,
];
export const flaggedQuestions = [4, 11];
export const receiptReferenceId = "REC-8854";

export const answerOptions: { key: AnswerKey; label: string }[] = [
  { key: "A", label: "6.0 Ω and 2.00 A" },
  { key: "B", label: "8.0 Ω and 1.00 A" },
  { key: "C", label: "10.0 Ω and 1.20 A" },
  { key: "D", label: "22.0 Ω and 0.55 A" },
];
