export type TutorTestStatus =
  | "Completed"
  | "Ongoing"
  | "Approved"
  | "Pending Approval";

export type TutorTest = {
  id: string;
  year: "year-1" | "year-2";
  term: number;
  subject: string;
  length: string;
  timeLimit: string;
  tested: number;
  totalStudents: number;
  assignedAt: string;
  expiresAt: string;
  status: TutorTestStatus;
};

export const tutorTests: TutorTest[] = [
  {
    id: "PHY-Y2-W3",
    year: "year-2",
    term: 1,
    subject: "Physics",
    length: "20 Qs",
    timeLimit: "45 mins",
    tested: 42,
    totalStudents: 42,
    assignedAt: "Dec 04, 2026 • 08:00",
    expiresAt: "Dec 06, 2026",
    status: "Completed",
  },
  {
    id: "PHY-Y2-W4",
    year: "year-2",
    term: 1,
    subject: "Physics",
    length: "20 Qs",
    timeLimit: "45 mins",
    tested: 29,
    totalStudents: 42,
    assignedAt: "Dec 10, 2026 • 08:00",
    expiresAt: "Dec 12, 2026",
    status: "Ongoing",
  },
  {
    id: "ROB-Y2-W4",
    year: "year-2",
    term: 1,
    subject: "Robotics",
    length: "15 Qs",
    timeLimit: "30 mins",
    tested: 34,
    totalStudents: 42,
    assignedAt: "Dec 10, 2026 • 09:30",
    expiresAt: "Dec 12, 2026",
    status: "Ongoing",
  },
  {
    id: "PHY-Y2-W2",
    year: "year-2",
    term: 1,
    subject: "Physics",
    length: "20 Qs",
    timeLimit: "45 mins",
    tested: 41,
    totalStudents: 42,
    assignedAt: "Nov 27, 2026 • 08:00",
    expiresAt: "Nov 29, 2026",
    status: "Completed",
  },
  {
    id: "PHY-Y2-W5",
    year: "year-2",
    term: 1,
    subject: "Physics",
    length: "20 Qs",
    timeLimit: "45 mins",
    tested: 0,
    totalStudents: 42,
    assignedAt: "Nov 27, 2026 • 08:00",
    expiresAt: "Dec 19, 2026",
    status: "Approved",
  },
  {
    id: "PHY-Y2-EX1",
    year: "year-2",
    term: 1,
    subject: "Physics",
    length: "50 Qs",
    timeLimit: "90 mins",
    tested: 0,
    totalStudents: 42,
    assignedAt: "Nov 27, 2026 • 08:00",
    expiresAt: "Dec 22, 2026",
    status: "Pending Approval",
  },
];
