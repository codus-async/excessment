import { authService } from "@/lib/auth/auth-service";
import type {
  ExamAttempt,
  SubmissionMethod,
  UpdateExamAttemptRequest,
} from "./examination-types";

export class ExaminationApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ExaminationApiError";
  }
}

export const examinationService = {
  startAttempt(attemptId: string) {
    return request<ExamAttempt>(
      `/api/examinations/${encodeURIComponent(attemptId)}`,
      { method: "POST" },
    );
  },

  getAttempt(attemptId: string) {
    return request<ExamAttempt | null>(
      `/api/examinations/${encodeURIComponent(attemptId)}`,
      { method: "GET" },
    );
  },

  updateAttempt(attemptId: string, update: UpdateExamAttemptRequest) {
    return request<ExamAttempt>(
      `/api/examinations/${encodeURIComponent(attemptId)}`,
      { method: "PATCH", body: JSON.stringify(update) },
    );
  },

  submitAttempt(attemptId: string, method: SubmissionMethod) {
    return request<ExamAttempt>(
      `/api/examinations/${encodeURIComponent(attemptId)}/submission`,
      { method: "POST", body: JSON.stringify({ method }) },
    );
  },
};

async function request<T>(
  path: string,
  init: RequestInit,
): Promise<T> {
  const session = await authService.getSession();
  if (!session || session.user.role !== "student") {
    throw new ExaminationApiError(
      "Sign in with a student account to access this test.",
      401,
    );
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Demo-Student-Id", session.user.institutionalId);
  if (init.body) headers.set("Content-Type", "application/json");

  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    credentials: "same-origin",
    headers,
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ExaminationApiError(
      "The examination service returned an invalid response.",
      response.status,
    );
  }

  if (!response.ok) {
    throw new ExaminationApiError(
      isErrorResponse(payload)
        ? payload.error
        : `The examination service returned status ${response.status}.`,
      response.status,
    );
  }

  return payload as T;
}

function isErrorResponse(value: unknown): value is { error: string } {
  return (
    value !== null &&
    typeof value === "object" &&
    "error" in value &&
    typeof value.error === "string"
  );
}
