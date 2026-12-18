export type AnswerKey = "A" | "B" | "C" | "D";

export type SubmissionMethod =
  | "Manual Student Submission"
  | "Automatic Timer Submission";

export type ExamQuestionOption = {
  key: AnswerKey;
  label: string;
};

export type ExamQuestion = {
  id: string;
  number: number;
  prompt: string;
  options: ExamQuestionOption[];
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  marks: number;
};

export type ExamStudent = {
  name: string;
  identifier: string;
  cohort: string;
};

export type ExamSubmission = {
  referenceId: string;
  method: SubmissionMethod;
  submittedAt: number;
  answeredCount: number;
  questionCount: number;
};

export type ExamAttempt = {
  attemptId: string;
  status: "in_progress" | "submitted";
  student: ExamStudent;
  subject: string;
  assessmentTitle: string;
  marksPerQuestion: number;
  durationSeconds: number;
  startedAt: number;
  expiresAt: number;
  serverNow: number;
  questions: ExamQuestion[];
  answers: Record<string, AnswerKey>;
  flaggedQuestionNumbers: number[];
  submission: ExamSubmission | null;
};

export type UpdateExamAttemptRequest =
  | {
      type: "answer";
      questionNumber: number;
      answer: AnswerKey | null;
    }
  | {
      type: "flag";
      questionNumber: number;
      flagged: boolean;
    };
