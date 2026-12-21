import type { TestDto, TestType } from "@/lib/tests/test-types";
import { formatDateTime } from "@/lib/tests/test-format";

export type DesignTest = {
  id: string;
  label: string;
  week: string;
  subject: string;
  subjectId: string;
  type: "Objective" | "Theory";
  apiType: TestType;
  length: string;
  editedAt: string;
  questionCount: number;
  className: string | null;
};

export function toDesignTest(test: TestDto): DesignTest {
  const type = test.type === "theory" ? "Theory" : "Objective";

  return {
    id: test.id,
    label: test.name,
    week: test.week,
    subject: test.subjectName ?? "Unknown subject",
    subjectId: test.subjectId,
    type,
    apiType: test.type,
    length: `${test.questionCount} Qs`,
    editedAt: formatDateTime(test.updatedAt),
    questionCount: test.questionCount,
    className: test.className,
  };
}
