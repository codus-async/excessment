import "server-only";
import {
  MockExaminationError,
  mockExaminationStore,
} from "./mock-examination-store";
import type { ExamStudent } from "./examination-types";

const MOCK_STUDENT: ExamStudent = {
  name: "Tunde Adeyemi",
  identifier: "STU-2026-042",
  cohort: "Year 2",
};

export async function withMockExamAccess(
  request: Request,
  action: (student: ExamStudent) => unknown | Promise<unknown>,
) {
  try {
    const student = authenticateDemoStudent(request);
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

export function authenticateDemoStudent(request: Request) {
  const identifier = request.headers.get("x-demo-student-id");
  if (!identifier) {
    throw new MockExaminationError("Sign in is required.", 401);
  }
  if (identifier !== MOCK_STUDENT.identifier) {
    throw new MockExaminationError(
      "You are not allowed to access this test attempt.",
      403,
    );
  }

  return MOCK_STUDENT;
}

export { mockExaminationStore };

const noStoreHeaders = {
  "Cache-Control": "no-store, max-age=0",
};
