export type TestType = "objective" | "theory";

export type TestKind = "design" | "class";

export type TestStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "ongoing"
  | "completed"
  | "archived";

export type QuestionMode = "standard" | "gap" | "rich";

export type TestSettings = {
  animate: boolean;
  autosave: boolean;
  clockBehavior: "pause" | "never";
  gradeSaving: "always" | "threshold";
  gradeThreshold: number;
  allowRetries: number;
  resultsVisibility: "detailed" | "grade_only" | "none";
  navigation: "backward" | "forward_only";
  canChangeAnswers: boolean;
  progressDisplay: "complete" | "right_wrong";
  level: number | null;
  order: "random" | "fixed";
  useAsDefault: boolean;
};

export const defaultTestSettings: TestSettings = {
  animate: true,
  autosave: true,
  clockBehavior: "pause",
  gradeSaving: "always",
  gradeThreshold: 50,
  allowRetries: 0,
  resultsVisibility: "detailed",
  navigation: "backward",
  canChangeAnswers: true,
  progressDisplay: "complete",
  level: 3,
  order: "random",
  useAsDefault: false,
};

export type PassageInput = {
  title: string;
  content: string;
};

export type PassageDto = {
  id: string;
  position: number;
  title: string;
  content: string;
};

export type ObjectiveOptionInput = {
  label: string;
  isCorrect: boolean;
};

export type ObjectiveOptionDto = {
  id: string;
  position: number;
  label: string;
  isCorrect: boolean;
};

export type ObjectiveQuestionInput = {
  mode: QuestionMode;
  prompt: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  marks: number;
  options: ObjectiveOptionInput[];
};

export type ObjectiveQuestionDto = {
  id: string;
  position: number;
  mode: QuestionMode;
  prompt: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  marks: number;
  options: ObjectiveOptionDto[];
};

export type TheoryNestedQuestionInput = {
  prompt: string;
  imageUrl: string;
  marks: number;
};

export type TheoryNestedQuestionDto = {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  marks: number;
};

export type TheorySubQuestionInput = {
  prompt: string;
  imageUrl: string;
  multiline: boolean;
  marks: number;
  nestedQuestions: TheoryNestedQuestionInput[];
};

export type TheorySubQuestionDto = {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  multiline: boolean;
  marks: number;
  nestedQuestions: TheoryNestedQuestionDto[];
};

export type TheoryQuestionInput = {
  prompt: string;
  imageUrl: string;
  marks: number;
  subQuestions: TheorySubQuestionInput[];
};

export type TheoryQuestionDto = {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  marks: number;
  subQuestions: TheorySubQuestionDto[];
};

export type QuestionsBundleInput = {
  passages: PassageInput[];
  objectiveQuestions: ObjectiveQuestionInput[];
  theoryQuestions: TheoryQuestionInput[];
};

export type TestDto = {
  id: string;
  code: string;
  name: string;
  subjectId: string;
  subjectName: string | null;
  classId: string;
  className: string | null;
  term: number;
  week: string;
  type: TestType;
  kind: TestKind;
  status: TestStatus;
  sourceDesignTestId: string | null;
  createdById: string;
  questionCount: number;
  timeLimitSeconds: number;
  assignedAt: string | null;
  expiresAt: string | null;
  instructions: string;
  settings: TestSettings;
  createdAt: string;
  updatedAt: string;
};

export type TestBundleDto = TestDto & {
  passages: PassageDto[];
  objectiveQuestions: ObjectiveQuestionDto[];
  theoryQuestions: TheoryQuestionDto[];
};

export type CreateTestInput = {
  name: string;
  subjectId: string;
  classId: string;
  term: number;
  week: string;
  type: TestType;
  timeLimitSeconds: number;
  assignedAt?: string;
  expiresAt?: string;
  instructions: string;
};

export type UpdateTestInput = {
  name?: string;
  subjectId?: string;
  classId?: string;
  term?: number;
  week?: string;
  type?: TestType;
  timeLimitSeconds?: number;
  assignedAt?: string | null;
  expiresAt?: string | null;
  instructions?: string;
};

export type SettingsUpdateInput = {
  settings?: Partial<TestSettings>;
  assignedAt?: string | null;
  expiresAt?: string | null;
  timeLimitSeconds?: number;
  instructions?: string;
};

export type AssignTestInput = {
  classId?: string;
  assignedAt?: string;
  expiresAt?: string | null;
};

export type TestListFilters = {
  subjectId?: string;
  classId?: string;
  term?: number;
  status?: TestStatus;
  type?: TestType;
};
