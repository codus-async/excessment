export type TutorGrade = {
  studentId: string;
  studentName: string;
  year: "year-1" | "year-2";
  subject: string;
  term: string;
  weeklyTests: number;
  practicals: number;
  termExam: number;
  total: number;
  grade: string;
  status: "Published" | "Verified" | "Pending";
};

export const tutorGrades: TutorGrade[] = [
  {
    studentId: "STD-2011",
    studentName: "Ifeanyi Okafor",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 26.1,
    practicals: 17.8,
    termExam: 43.5,
    total: 87.4,
    grade: "A",
    status: "Published",
  },
  {
    studentId: "STD-2024",
    studentName: "Halima Abdullahi",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 22.5,
    practicals: 15.9,
    termExam: 37.2,
    total: 75.6,
    grade: "B",
    status: "Verified",
  },
  {
    studentId: "STD-2038",
    studentName: "Samuel Ogunleye",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 17.4,
    practicals: 12.6,
    termExam: 28.5,
    total: 58.5,
    grade: "D",
    status: "Pending",
  },
  {
    studentId: "STD-2045",
    studentName: "Ngozi Eze",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 27.9,
    practicals: 18.9,
    termExam: 45.4,
    total: 92.2,
    grade: "A+",
    status: "Published",
  },
  {
    studentId: "STD-2052",
    studentName: "Yusuf Lawal",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 24.3,
    practicals: 16.8,
    termExam: 40.2,
    total: 81.3,
    grade: "A",
    status: "Verified",
  },
  {
    studentId: "STD-2060",
    studentName: "Amaka Nwankwo",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 20.4,
    practicals: 14.2,
    termExam: 33.8,
    total: 68.4,
    grade: "C",
    status: "Verified",
  },
  {
    studentId: "STD-2067",
    studentName: "Damilola Adeyemi",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 25.5,
    practicals: 17.1,
    termExam: 41.9,
    total: 84.5,
    grade: "A",
    status: "Published",
  },
  {
    studentId: "STD-2074",
    studentName: "Sadiq Mohammed",
    year: "year-2",
    subject: "Physics",
    term: "Term 1",
    weeklyTests: 23.4,
    practicals: 16.2,
    termExam: 38.9,
    total: 78.5,
    grade: "B",
    status: "Pending",
  },
];
