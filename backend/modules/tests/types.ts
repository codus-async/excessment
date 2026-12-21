import type {
  QuestionMode,
  Test,
  TestKind,
  TestSettings,
  TestStatus,
  TestType,
} from "../../db/schema";

export type { QuestionMode, TestKind, TestSettings, TestStatus, TestType };

export interface PassageInput {
  title: string;
  content: string;
}

export interface ObjectiveOptionInput {
  label: string;
  isCorrect: boolean;
}

export interface ObjectiveQuestionInput {
  mode: QuestionMode;
  prompt: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  marks: number;
  options: ObjectiveOptionInput[];
}

export interface TheoryNestedQuestionInput {
  prompt: string;
  imageUrl: string;
  marks: number;
}

export interface TheorySubQuestionInput {
  prompt: string;
  imageUrl: string;
  multiline: boolean;
  marks: number;
  nestedQuestions: TheoryNestedQuestionInput[];
}

export interface TheoryQuestionInput {
  prompt: string;
  imageUrl: string;
  marks: number;
  subQuestions: TheorySubQuestionInput[];
}

export interface QuestionsBundleInput {
  passages: PassageInput[];
  objectiveQuestions: ObjectiveQuestionInput[];
  theoryQuestions: TheoryQuestionInput[];
}

export interface CreateTestInput {
  name: string;
  subjectId: string;
  classId: string;
  term: number;
  week: string;
  type: TestType;
  timeLimitSeconds: number;
  assignedAt?: Date;
  expiresAt?: Date;
  instructions: string;
}

export interface UpdateTestInput {
  name?: string;
  subjectId?: string;
  classId?: string;
  term?: number;
  week?: string;
  type?: TestType;
  timeLimitSeconds?: number;
  assignedAt?: Date | null;
  expiresAt?: Date | null;
  instructions?: string;
}

export interface AssignTestInput {
  classId?: string;
  assignedAt?: Date;
  expiresAt?: Date | null;
}

export interface SettingsUpdateInput {
  settings: Partial<TestSettings>;
  assignedAt?: Date | null;
  expiresAt?: Date | null;
  timeLimitSeconds?: number;
  instructions?: string;
}

export interface TestListFilters {
  subjectId?: string;
  classId?: string;
  term?: number;
  status?: TestStatus;
  type?: TestType;
}

export interface PassageDto {
  id: string;
  position: number;
  title: string;
  content: string;
}

export interface ObjectiveOptionDto {
  id: string;
  position: number;
  label: string;
  isCorrect: boolean;
}

export interface ObjectiveQuestionDto {
  id: string;
  position: number;
  mode: QuestionMode;
  prompt: string;
  gapPrompt: string;
  underlineText: string;
  imageUrl: string;
  marks: number;
  options: ObjectiveOptionDto[];
}

export interface TheoryNestedQuestionDto {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  marks: number;
}

export interface TheorySubQuestionDto {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  multiline: boolean;
  marks: number;
  nestedQuestions: TheoryNestedQuestionDto[];
}

export interface TheoryQuestionDto {
  id: string;
  position: number;
  prompt: string;
  imageUrl: string;
  marks: number;
  subQuestions: TheorySubQuestionDto[];
}

export interface TestDto {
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
  assignedAt: Date | null;
  expiresAt: Date | null;
  instructions: string;
  settings: TestSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestBundleDto extends TestDto {
  passages: PassageDto[];
  objectiveQuestions: ObjectiveQuestionDto[];
  theoryQuestions: TheoryQuestionDto[];
}

export type TestRow = Test;
