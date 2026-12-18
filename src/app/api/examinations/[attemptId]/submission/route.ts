import { withMockExamAccess, mockExaminationStore } from "@/lib/examination/mock-exam-api";
import type { SubmissionMethod } from "@/lib/examination/examination-types";

type RouteContext = {
  params: Promise<{ attemptId: string }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { attemptId } = await params;
  const body = await parseJson(request);
  if (!isSubmissionMethod(body)) {
    return Response.json(
      { error: "The submission request is invalid." },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }

  return withMockExamAccess(request, (student) =>
    mockExaminationStore.submitAttempt(
      student.identifier,
      attemptId,
      body.method,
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

function isSubmissionMethod(
  value: unknown,
): value is { method: SubmissionMethod } {
  if (!value || typeof value !== "object") return false;
  const method = (value as { method?: unknown }).method;
  return (
    method === "Manual Student Submission" ||
    method === "Automatic Timer Submission"
  );
}
