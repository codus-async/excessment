/* -------------------------------------------------------------------------
 * Assessment lobby fixtures
 * Replace with the scheduling service response once the API is connected.
 * ---------------------------------------------------------------------- */

export type AssessmentStatus =
  | "submitted"
  | "missed"
  | "active"
  | "locked"
  | "scheduled";

export type AssessmentBlock = {
  id: string;
  position: number;
  subject: string;
  code: string;
  startsAt: string;
  endsAt: string;
  status: AssessmentStatus;
};

export type ActiveAssessment = {
  blockId: string;
  detail: string;
  questionCount: number;
  durationMinutes: number;
  /** Seconds until the objective window closes. */
  closesInSeconds: number;
};

export type StudentSummary = {
  name: string;
  identifier: string;
  cohort: string;
};

export const studentSummary: StudentSummary = {
  name: "Tunde Adeyemi",
  identifier: "STU-2026-042",
  cohort: "Year 2",
};

export const todaySchedule: AssessmentBlock[] = [
  {
    id: "maths",
    position: 1,
    subject: "Mathematics",
    code: "MATHS",
    startsAt: "08:20",
    endsAt: "09:00",
    status: "submitted",
  },
  {
    id: "biology",
    position: 2,
    subject: "Biology",
    code: "BIO",
    startsAt: "09:05",
    endsAt: "09:45",
    status: "missed",
  },
  {
    id: "physics",
    position: 3,
    subject: "Physics",
    code: "PHY",
    startsAt: "09:50",
    endsAt: "10:30",
    status: "active",
  },
  {
    id: "civic-education",
    position: 4,
    subject: "Civic Education",
    code: "CIVIC",
    startsAt: "10:35",
    endsAt: "11:15",
    status: "locked",
  },
  {
    id: "robotics",
    position: 5,
    subject: "Robotics",
    code: "ROB",
    startsAt: "11:20",
    endsAt: "12:00",
    status: "locked",
  },
];

export const activeAssessment: ActiveAssessment = {
  blockId: "physics",
  detail: "Physics — Week 3 Objective",
  questionCount: 20,
  durationMinutes: 30,
  closesInSeconds: 37 * 60 + 20,
};

export const nextSession = {
  title: "Second Friday",
  blocks: [
    {
      id: "english",
      position: 1,
      subject: "English Language",
      code: "ENG",
      startsAt: "08:20",
      endsAt: "09:00",
      status: "scheduled",
    },
    {
      id: "further-mathematics",
      position: 2,
      subject: "Further Mathematics",
      code: "F.MATHS",
      startsAt: "09:05",
      endsAt: "09:45",
      status: "scheduled",
    },
    {
      id: "chemistry",
      position: 3,
      subject: "Chemistry",
      code: "CHE",
      startsAt: "09:50",
      endsAt: "10:30",
      status: "scheduled",
    },
    {
      id: "technical-drawing",
      position: 4,
      subject: "Technical Drawing",
      code: "TECH",
      startsAt: "10:35",
      endsAt: "11:15",
      status: "scheduled",
    },
  ] satisfies AssessmentBlock[],
};
