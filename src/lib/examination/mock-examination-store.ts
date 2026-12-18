import "server-only";
import { randomUUID } from "node:crypto";
import type {
  AnswerKey,
  ExamAttempt,
  ExamQuestion,
  ExamStudent,
  SubmissionMethod,
} from "./examination-types";
import {
  getPublicMockQuestions,
  MOCK_EXAM_ATTEMPT_ID,
  MOCK_EXAM_DURATION_SECONDS,
  mockPhysicsQuestions,
} from "./mock-question-bank";

const MOCK_STUDENT: ExamStudent = {
  name: "Tunde Adeyemi",
  identifier: "STU-2026-042",
  cohort: "Year 2",
};

type MockAttemptRecord = {
  attemptId: string;
  student: ExamStudent;
  startedAt: number;
  expiresAt: number;
  answers: Record<string, AnswerKey>;
  flaggedQuestionNumbers: Set<number>;
  submission: ExamAttempt["submission"];
  correctAnswerCount: number | null;
};

type StoreGlobal = typeof globalThis & {
  __excessmentMockExamAttempts?: Map<string, MockAttemptRecord>;
};

const storeGlobal = globalThis as StoreGlobal;
const attempts =
  storeGlobal.__excessmentMockExamAttempts ??
  (storeGlobal.__excessmentMockExamAttempts = new Map());

export class MockExaminationError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MockExaminationError";
  }
}

export class MockExaminationStore {
  startAttempt(studentIdentifier: string, attemptId: string): ExamAttempt {
    this.assertKnownAttempt(attemptId);
    const existing = attempts.get(this.key(studentIdentifier, attemptId));
    if (existing) return this.getAttemptResult(existing);

    const startedAt = Date.now();
    const record: MockAttemptRecord = {
      attemptId,
      student: MOCK_STUDENT,
      startedAt,
      expiresAt: startedAt + MOCK_EXAM_DURATION_SECONDS * 1000,
      answers: {},
      flaggedQuestionNumbers: new Set(),
      submission: null,
      correctAnswerCount: null,
    };
    attempts.set(this.key(studentIdentifier, attemptId), record);
    return this.toClientAttempt(record);
  }

  getAttempt(
    studentIdentifier: string,
    attemptId: string,
  ): ExamAttempt | null {
    this.assertKnownAttempt(attemptId);
    const record = attempts.get(this.key(studentIdentifier, attemptId));
    return record ? this.getAttemptResult(record) : null;
  }

  updateAttempt(
    studentIdentifier: string,
    attemptId: string,
    update:
      | { type: "answer"; questionNumber: number; answer: AnswerKey | null }
      | { type: "flag"; questionNumber: number; flagged: boolean },
  ): ExamAttempt {
    const record = this.requireAttempt(studentIdentifier, attemptId);
    if (record.submission) return this.toClientAttempt(record);
    if (this.submitIfExpired(record)) return this.toClientAttempt(record);

    const question = mockPhysicsQuestions.find(
      (item) => item.number === update.questionNumber,
    );
    if (!question) {
      throw new MockExaminationError("Question was not found.", 404);
    }

    if (update.type === "answer") {
      if (
        update.answer !== null &&
        !question.options.some((option) => option.key === update.answer)
      ) {
        throw new MockExaminationError(
          "The selected answer is not valid for this question.",
          400,
        );
      }

      if (update.answer) record.answers[question.id] = update.answer;
      else delete record.answers[question.id];
    } else if (update.flagged) {
      record.flaggedQuestionNumbers.add(question.number);
    } else {
      record.flaggedQuestionNumbers.delete(question.number);
    }

    return this.toClientAttempt(record);
  }

  submitAttempt(
    studentIdentifier: string,
    attemptId: string,
    requestedMethod: SubmissionMethod,
  ): ExamAttempt {
    const record = this.requireAttempt(studentIdentifier, attemptId);
    if (!record.submission) {
      this.finalize(
        record,
        record.expiresAt <= Date.now()
          ? "Automatic Timer Submission"
          : requestedMethod,
      );
    }

    return this.toClientAttempt(record);
  }

  private getAttemptResult(record: MockAttemptRecord) {
    this.submitIfExpired(record);
    return this.toClientAttempt(record);
  }

  private submitIfExpired(record: MockAttemptRecord) {
    if (!record.submission && record.expiresAt <= Date.now()) {
      this.finalize(record, "Automatic Timer Submission");
      return true;
    }

    return false;
  }

  private finalize(
    record: MockAttemptRecord,
    method: SubmissionMethod,
  ) {
    const submittedAt = Date.now();
    record.correctAnswerCount = mockPhysicsQuestions.reduce(
      (count, question) =>
        count + Number(record.answers[question.id] === question.correctAnswer),
      0,
    );
    record.submission = {
      referenceId: `REC-${randomUUID().slice(0, 8).toUpperCase()}`,
      method,
      submittedAt,
      answeredCount: Object.keys(record.answers).length,
      questionCount: mockPhysicsQuestions.length,
    };
  }

  private requireAttempt(studentIdentifier: string, attemptId: string) {
    this.assertKnownAttempt(attemptId);
    const record = attempts.get(this.key(studentIdentifier, attemptId));
    if (!record) {
      throw new MockExaminationError(
        "This test attempt has not been started.",
        404,
      );
    }
    return record;
  }

  private assertKnownAttempt(attemptId: string) {
    if (attemptId !== MOCK_EXAM_ATTEMPT_ID) {
      throw new MockExaminationError("Test attempt was not found.", 404);
    }
  }

  private key(studentIdentifier: string, attemptId: string) {
    return `${studentIdentifier.toLowerCase()}:${attemptId}`;
  }

  private toClientAttempt(record: MockAttemptRecord): ExamAttempt {
    const questions: ExamQuestion[] = getPublicMockQuestions();
    return {
      attemptId: record.attemptId,
      status: record.submission ? "submitted" : "in_progress",
      student: record.student,
      subject: "Physics (PHY)",
      assessmentTitle: "Week 3 — Weekly Objective Test",
      marksPerQuestion: 5,
      durationSeconds: MOCK_EXAM_DURATION_SECONDS,
      startedAt: record.startedAt,
      expiresAt: record.expiresAt,
      serverNow: Date.now(),
      questions,
      answers: { ...record.answers },
      flaggedQuestionNumbers: [...record.flaggedQuestionNumbers].sort(
        (left, right) => left - right,
      ),
      submission: record.submission ? { ...record.submission } : null,
    };
  }
}

export const mockExaminationStore = new MockExaminationStore();
