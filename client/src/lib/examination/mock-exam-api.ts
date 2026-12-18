import "server-only";
import {
  MockExaminationError,
  mockExaminationStore,
} from "./mock-examination-store";
import type { ExamStudent } from "./examination-types";
import { AUTH_API_URL } from "@/lib/auth/auth-api-url";

type CurrentUserResponse = {
  user: {
    fullName: string;
    email: string;
    role: string;
  };
};

export async function withMockExamAccess(
  request: Request,
  action: (student: ExamStudent) => unknown | Promise<unknown>,
) {
  try {
    const student = await authenticateStudent(request);
    const body = await action(student);
    return Response.json(body, { headers: noStoreHeaders });
  } catch (error) {
    if (error instanceof MockExaminationError) {
      return Response.json(
        { error: error.message },
        { status: error.status, headers: noStoreHeaders },
      );
    }

    throw error;
  }
}

async function authenticateStudent(request: Request): Promise<ExamStudent> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    throw new MockExaminationError("Sign in is required.", 401);
  }

  const response = await fetch(`${AUTH_API_URL}/auth/me`, {
    headers: { Authorization: authorization },
    cache: "no-store",
  });
  if (response.status === 401) {
    throw new MockExaminationError("Your session has expired.", 401);
  }
  if (!response.ok) {
    throw new Error(
      `Unable to verify the student session (status ${response.status}).`,
    );
  }

  const payload: unknown = await response.json();
  if (!isCurrentUserResponse(payload)) {
    throw new Error("The authentication service returned an invalid user.");
  }
  if (payload.user.role !== "student") {
    throw new MockExaminationError(
      "You are not allowed to access this test attempt.",
      403,
    );
  }

  return {
    name: payload.user.fullName,
    identifier: payload.user.email,
    cohort: "Year 2",
  };
}

function isCurrentUserResponse(
  value: unknown,
): value is CurrentUserResponse {
  if (!isRecord(value) || !isRecord(value.user)) return false;
  const user = value.user;
  return (
    typeof user.fullName === "string" &&
    typeof user.email === "string" &&
    typeof user.role === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export { mockExaminationStore };

const noStoreHeaders = {
  "Cache-Control": "no-store, max-age=0",
};
