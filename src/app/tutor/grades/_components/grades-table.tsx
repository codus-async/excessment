import type { TutorGrade } from "../_data";

type GradesTableProps = {
  grades: TutorGrade[];
};

function gradeClassName(grade: string) {
  if (grade === "A+") {
    return "bg-status-success-bg text-status-success";
  }
  if (grade === "A") {
    return "bg-navy-tint text-academic-navy";
  }
  return "bg-slate-canvas text-slate-900";
}

function statusClassName(status: TutorGrade["status"]) {
  return status === "Pending"
    ? "bg-status-warning-bg text-status-warning"
    : "bg-status-success-bg text-status-success";
}

export function GradesTable({ grades }: GradesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-border/60 bg-slate-canvas/60 text-slate-600">
            <th
              scope="col"
              className="whitespace-nowrap py-sm pl-lg pr-sm font-micro text-micro uppercase tracking-wider"
            >
              Student ID
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm font-micro text-micro uppercase tracking-wider"
            >
              Student Name
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm text-right font-micro text-micro uppercase tracking-wider"
            >
              Weekly Tests (30%)
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm text-right font-micro text-micro uppercase tracking-wider"
            >
              Practicals (20%)
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm text-right font-micro text-micro uppercase tracking-wider"
            >
              Term Exam (50%)
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm text-right font-micro text-micro uppercase tracking-wider"
            >
              Total (100%)
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-sm py-sm font-micro text-micro uppercase tracking-wider"
            >
              Grade
            </th>
            <th
              scope="col"
              className="whitespace-nowrap py-sm pl-sm pr-lg text-right font-micro text-micro uppercase tracking-wider"
            >
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-border/60">
          {grades.length > 0 ? (
            grades.map((grade) => (
              <tr
                key={grade.studentId}
                className="transition-colors duration-state-change ease-state-change hover:bg-slate-canvas/50"
              >
                <td className="whitespace-nowrap py-md pl-lg pr-sm font-code text-code tabular-nums text-slate-600">
                  {grade.studentId}
                </td>
                <td className="whitespace-nowrap px-sm py-md font-caption text-caption-strong text-slate-900">
                  {grade.studentName}
                </td>
                <td className="whitespace-nowrap px-sm py-md text-right font-small text-small tabular-nums text-slate-600">
                  {grade.weeklyTests.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-sm py-md text-right font-small text-small tabular-nums text-slate-600">
                  {grade.practicals.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-sm py-md text-right font-small text-small tabular-nums text-slate-600">
                  {grade.termExam.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-sm py-md text-right font-caption text-caption-strong tabular-nums text-slate-900">
                  {grade.total.toFixed(2)}%
                </td>
                <td className="whitespace-nowrap px-sm py-md">
                  <span
                    className={[
                      "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro",
                      gradeClassName(grade.grade),
                    ].join(" ")}
                  >
                    {grade.grade}
                  </span>
                </td>
                <td className="whitespace-nowrap py-md pl-sm pr-lg text-right">
                  <span
                    className={[
                      "inline-flex items-center rounded-pill px-sm py-xxs font-micro text-micro",
                      statusClassName(grade.status),
                    ].join(" ")}
                  >
                    {grade.status}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={8}
                className="px-lg py-xl text-center font-caption text-caption text-slate-600"
              >
                No grades found for the selected filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
