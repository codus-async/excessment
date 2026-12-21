import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoles = ["student", "tutor", "admin"] as const;
export type UserRole = (typeof userRoles)[number];

export const userRoleEnum = pgEnum("user_role", ["student", "tutor", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("password_reset_tokens_user_id_idx").on(table.userId)],
);

export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 80 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const testTypes = ["objective", "theory"] as const;
export type TestType = (typeof testTypes)[number];
export const testTypeEnum = pgEnum("test_type", testTypes);

export const testStatuses = [
  "draft",
  "pending_approval",
  "approved",
  "ongoing",
  "completed",
  "archived",
] as const;
export type TestStatus = (typeof testStatuses)[number];
export const testStatusEnum = pgEnum("test_status", testStatuses);

export const testKinds = ["design", "class"] as const;
export type TestKind = (typeof testKinds)[number];
export const testKindEnum = pgEnum("test_kind", testKinds);

export const questionModes = ["standard", "gap", "rich"] as const;
export type QuestionMode = (typeof questionModes)[number];
export const questionModeEnum = pgEnum("question_mode", questionModes);

export interface TestSettings {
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
}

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

export const tests = pgTable(
  "tests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: varchar("code", { length: 16 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    term: integer("term").notNull().default(1),
    week: varchar("week", { length: 40 }).notNull(),
    type: testTypeEnum("type").notNull(),
    kind: testKindEnum("kind").notNull().default("class"),
    status: testStatusEnum("status").notNull().default("draft"),
    sourceDesignTestId: uuid("source_design_test_id").references(
      (): AnyPgColumn => tests.id,
      { onDelete: "set null" },
    ),
    createdById: uuid("created_by_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionCount: integer("question_count").notNull().default(0),
    timeLimitSeconds: integer("time_limit_seconds").notNull().default(2700),
    assignedAt: timestamp("assigned_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    instructions: text("instructions").notNull().default(""),
    settings: jsonb("settings")
      .$type<TestSettings>()
      .notNull()
      .default(defaultTestSettings),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("tests_created_by_idx").on(table.createdById),
    index("tests_class_term_idx").on(table.classId, table.term),
    index("tests_subject_idx").on(table.subjectId),
    index("tests_status_idx").on(table.status),
    index("tests_kind_idx").on(table.kind),
    index("tests_source_design_idx").on(table.sourceDesignTestId),
  ],
);

export const passages = pgTable(
  "passages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    title: varchar("title", { length: 160 }).notNull().default(""),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("passages_test_position_idx").on(table.testId, table.position)],
);

export const objectiveQuestions = pgTable(
  "objective_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    mode: questionModeEnum("mode").notNull().default("standard"),
    prompt: text("prompt").notNull().default(""),
    gapPrompt: text("gap_prompt").notNull().default(""),
    underlineText: varchar("underline_text", { length: 240 })
      .notNull()
      .default(""),
    imageUrl: text("image_url").notNull().default(""),
    marks: integer("marks").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("objective_questions_test_position_idx").on(
      table.testId,
      table.position,
    ),
  ],
);

export const objectiveQuestionOptions = pgTable(
  "objective_question_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => objectiveQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    label: text("label").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
  },
  (table) => [
    uniqueIndex("objective_question_options_question_position_uq").on(
      table.questionId,
      table.position,
    ),
    index("objective_question_options_question_idx").on(table.questionId),
  ],
);

export const theoryQuestions = pgTable(
  "theory_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    prompt: text("prompt").notNull(),
    imageUrl: text("image_url").notNull().default(""),
    marks: integer("marks").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("theory_questions_test_position_idx").on(
      table.testId,
      table.position,
    ),
  ],
);

export const theorySubQuestions = pgTable(
  "theory_sub_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => theoryQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    prompt: text("prompt").notNull(),
    imageUrl: text("image_url").notNull().default(""),
    multiline: boolean("multiline").notNull().default(false),
    marks: integer("marks").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("theory_sub_questions_question_position_uq").on(
      table.questionId,
      table.position,
    ),
    index("theory_sub_questions_question_idx").on(table.questionId),
  ],
);

export const theoryNestedQuestions = pgTable(
  "theory_nested_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subQuestionId: uuid("sub_question_id")
      .notNull()
      .references(() => theorySubQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    prompt: text("prompt").notNull(),
    imageUrl: text("image_url").notNull().default(""),
    marks: integer("marks").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("theory_nested_questions_sub_position_uq").on(
      table.subQuestionId,
      table.position,
    ),
    index("theory_nested_questions_sub_idx").on(table.subQuestionId),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export type Class = typeof classes.$inferSelect;
export type Subject = typeof subjects.$inferSelect;

export type Test = typeof tests.$inferSelect;
export type NewTest = typeof tests.$inferInsert;

export type Passage = typeof passages.$inferSelect;
export type ObjectiveQuestion = typeof objectiveQuestions.$inferSelect;
export type ObjectiveQuestionOption =
  typeof objectiveQuestionOptions.$inferSelect;
export type TheoryQuestion = typeof theoryQuestions.$inferSelect;
export type TheorySubQuestion = typeof theorySubQuestions.$inferSelect;
export type TheoryNestedQuestion = typeof theoryNestedQuestions.$inferSelect;
