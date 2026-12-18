export type ScoreItem = {
  label: string;
  score: string;
};

export type ScoreSection = {
  title: string;
  items: ScoreItem[];
};

export type SubjectResult = {
  id: string;
  name: string;
  tests: string;
  exam: string;
  coursework: string;
  finalScore: string;
  grade: string;
  breakdown: ScoreSection[];
};

export const terms = [
  "Term 1 (Year 1)",
  "Term 2 (Year 1)",
  "Term 3 (Year 1)",
  "Term 1 (Year 2)",
  "Term 2 (Year 2)",
  "Term 3 (Year 2)",
];

export const subjects: SubjectResult[] = [
  {
    id: "eng",
    name: "English",
    tests: "20.75",
    exam: "50.80",
    coursework: "13.83",
    finalScore: "85.38",
    grade: "A",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "8.50" },
          { label: "Theory", score: "12.25" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "17.60" },
          { label: "Theory", score: "33.20" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "9.00" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "phy",
    name: "Physics",
    tests: "19.50",
    exam: "51.00",
    coursework: "13.33",
    finalScore: "83.83",
    grade: "A",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "8.00" },
          { label: "Theory", score: "11.50" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "12.60" },
          { label: "Theory", score: "24.90" },
          { label: "Prac", score: "13.50" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "8.50" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "maths",
    name: "Mathematics",
    tests: "22.70",
    exam: "55.20",
    coursework: "14.33",
    finalScore: "92.23",
    grade: "A+",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "9.20" },
          { label: "Theory", score: "13.50" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "18.40" },
          { label: "Theory", score: "36.80" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "9.50" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "fmaths",
    name: "Further Mathematics",
    tests: "19.20",
    exam: "47.32",
    coursework: "13.33",
    finalScore: "79.85",
    grade: "B",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "7.80" },
          { label: "Theory", score: "11.40" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "16.00" },
          { label: "Theory", score: "31.32" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "8.50" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "che",
    name: "Chemistry",
    tests: "18.30",
    exam: "46.65",
    coursework: "12.83",
    finalScore: "77.78",
    grade: "B",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "7.50" },
          { label: "Theory", score: "10.80" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "11.40" },
          { label: "Theory", score: "22.50" },
          { label: "Prac", score: "12.75" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "8.00" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "bio",
    name: "Biology",
    tests: "21.00",
    exam: "52.80",
    coursework: "13.83",
    finalScore: "87.63",
    grade: "A",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "8.40" },
          { label: "Theory", score: "12.60" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "13.20" },
          { label: "Theory", score: "25.80" },
          { label: "Prac", score: "13.80" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "9.00" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "rob",
    name: "Robotics",
    tests: "22.80",
    exam: "55.65",
    coursework: "14.33",
    finalScore: "92.78",
    grade: "A+",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "9.00" },
          { label: "Theory", score: "13.80" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "13.80" },
          { label: "Theory", score: "27.60" },
          { label: "Prac", score: "14.25" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "9.50" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "tech",
    name: "Technology",
    tests: "19.80",
    exam: "48.00",
    coursework: "13.33",
    finalScore: "81.13",
    grade: "A",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "8.10" },
          { label: "Theory", score: "11.70" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "12.00" },
          { label: "Theory", score: "23.40" },
          { label: "Prac", score: "12.60" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "8.50" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
  {
    id: "civic",
    name: "Civic Education",
    tests: "21.80",
    exam: "51.60",
    coursework: "13.83",
    finalScore: "87.23",
    grade: "A",
    breakdown: [
      {
        title: "Weekly Tests",
        items: [
          { label: "Obj", score: "8.80" },
          { label: "Theory", score: "13.00" },
        ],
      },
      {
        title: "Final Exam",
        items: [
          { label: "Obj", score: "17.20" },
          { label: "Theory", score: "34.40" },
        ],
      },
      {
        title: "Coursework",
        items: [
          { label: "Assign", score: "9.00" },
          { label: "Att", score: "4.83" },
        ],
      },
    ],
  },
];
