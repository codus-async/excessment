export type DesignTest = {
  id: string;
  label: string;
  week: string;
  subject: string;
  type: "Objective" | "Theory";
  length: string;
  editedAt: string;
  status: "Draft";
};

export const designTests: DesignTest[] = [
  {
    id: "week-3-physics",
    label: "Week 3 — Physics",
    week: "Week 3",
    subject: "Physics",
    type: "Objective",
    length: "20 Qs",
    editedAt: "Dec 04, 2026 • 07:45",
    status: "Draft",
  },
  {
    id: "week-4-physics",
    label: "Week 4 — Physics",
    week: "Week 4",
    subject: "Physics",
    type: "Theory",
    length: "5 Qs",
    editedAt: "Dec 10, 2026 • 14:20",
    status: "Draft",
  },
  {
    id: "week-4-robotics",
    label: "Week 4 — Robotics",
    week: "Week 4",
    subject: "Robotics",
    type: "Objective",
    length: "15 Qs",
    editedAt: "Dec 09, 2026 • 16:10",
    status: "Draft",
  },
  {
    id: "week-2-physics",
    label: "Week 2 — Physics",
    week: "Week 2",
    subject: "Physics",
    type: "Objective",
    length: "20 Qs",
    editedAt: "Nov 26, 2026 • 11:05",
    status: "Draft",
  },
  {
    id: "week-5-physics",
    label: "Week 5 — Physics",
    week: "Week 5",
    subject: "Physics",
    type: "Objective",
    length: "20 Qs",
    editedAt: "Dec 10, 2026 • 18:30",
    status: "Draft",
  },
  {
    id: "term-exam-physics",
    label: "Term Exam — Physics",
    week: "Term Exam",
    subject: "Physics",
    type: "Theory",
    length: "50 Qs",
    editedAt: "Dec 08, 2026 • 09:15",
    status: "Draft",
  },
];
