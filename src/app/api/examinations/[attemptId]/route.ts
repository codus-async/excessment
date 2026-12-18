import { withMockExamAccess, mockExaminationStore } from "@/lib/examination/mock-exam-api";
import type { AnswerKey, UpdateExamAttemptRequest } from "@/lib/examination/examination-types";

type RouteContext = {
  params: Promise<{ attemptId: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  const { attemptId } = await params;
  return withMockExamAccess(request, (student) =>
    mockExaminationStore.getAttempt(student.identifier, attemptId),
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const { attemptId } = await params;
  return withMockExamAccess(request, (student) =>
    mockExaminationStore.startAttempt(student.identifier, attemptId),
  );
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { attemptId } = await params;
  const body = await parseJson(request);
  if (!isUpdateRequest(body)) {
    return Response.json(
      { error: "The answer update request is invalid." },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }

  return withMockExamAccess(request, (student) =>
    mockExaminationStore.updateAttempt(
      student.identifier,
      attemptId,
      body,
    ),
  );
}

async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function isUpdateRequest(value: unknown): value is UpdateExamAttemptRequest {
  if (!value || typeof value !== "object") return false;

  const update = value as Partial<UpdateExamAttemptRequest>;
  if (
    typeof update.questionNumber !== "number" ||
    !Number.isInteger(update.questionNumber)
  ) {
    return false;
  }

  if (update.type === "answer") {
    return update.answer === null || isAnswerKey(update.answer);
  }

  return update.type === "flag" && typeof update.flagged === "boolean";
}

function isAnswerKey(value: unknown): value is AnswerKey {
  return value === "A" || value === "B" || value === "C" || value === "D";
}
