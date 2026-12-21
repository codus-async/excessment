import { questionModes, testTypes, type TestSettings } from "../../db/schema";
import { HttpError } from "../../utils/http-error";
import {
  readArray,
  readDate,
  readEnum,
  readInt,
  readOptionalBoolean,
  readOptionalEnum,
  readOptionalInt,
  readString,
  readUuid,
  requireRecord,
} from "../../utils/validation";
import type {
  AssignTestInput,
  CreateTestInput,
  ObjectiveQuestionInput,
  PassageInput,
  QuestionsBundleInput,
  SettingsUpdateInput,
  TheoryQuestionInput,
  TheorySubQuestionInput,
  TheoryNestedQuestionInput,
  UpdateTestInput,
} from "./types";

export const WEEKS = [
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Week 5",
  "Week 6",
  "Term Exam",
] as const;

const MAX_OBJECTIVE_QUESTIONS = 200;
const MAX_THEORY_QUESTIONS = 100;
const MAX_PASSAGES = 20;
const MAX_SUB_QUESTIONS = 50;
const MAX_NESTED_QUESTIONS = 50;
const MAX_MARKS = 100;

function readTerm(value: unknown, field: string): number {
  const numeric =
    typeof value === "string" && value.trim().length > 0
      ? Number(value)
      : value;
  return readInt(numeric, field, { min: 1, max: 4 });
}

function readDateOrNull(
  value: unknown,
  field: string,
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return readDate(value, field, true);
}

function parseSettingsPatch(value: unknown): Partial<TestSettings> {
  const raw = value === undefined ? {} : requireRecord(value, "settings");
  const patch: Partial<TestSettings> = {};

  const booleanFields = [
    "animate",
    "autosave",
    "canChangeAnswers",
    "useAsDefault",
  ] as const;

  for (const field of booleanFields) {
    if (field in raw) {
      const parsed = readOptionalBoolean(raw[field], `settings.${field}`);
      if (parsed !== undefined) patch[field] = parsed;
    }
  }

  if ("clockBehavior" in raw) {
    patch.clockBehavior = readOptionalEnum(raw.clockBehavior, "settings.clockBehavior", [
      "pause",
      "never",
    ]);
  }

  if ("gradeSaving" in raw) {
    patch.gradeSaving = readOptionalEnum(raw.gradeSaving, "settings.gradeSaving", [
      "always",
      "threshold",
    ]);
  }

  if ("gradeThreshold" in raw) {
    patch.gradeThreshold = readOptionalInt(
      raw.gradeThreshold,
      "settings.gradeThreshold",
      { min: 0, max: 100 },
    );
  }

  if ("allowRetries" in raw) {
    patch.allowRetries = readOptionalInt(
      raw.allowRetries,
      "settings.allowRetries",
      { min: 0, max: 100 },
    );
  }

  if ("resultsVisibility" in raw) {
    patch.resultsVisibility = readOptionalEnum(
      raw.resultsVisibility,
      "settings.resultsVisibility",
      ["detailed", "grade_only", "none"],
    );
  }

  if ("navigation" in raw) {
    patch.navigation = readOptionalEnum(raw.navigation, "settings.navigation", [
      "backward",
      "forward_only",
    ]);
  }

  if ("progressDisplay" in raw) {
    patch.progressDisplay = readOptionalEnum(
      raw.progressDisplay,
      "settings.progressDisplay",
      ["complete", "right_wrong"],
    );
  }

  if ("order" in raw) {
    patch.order = readOptionalEnum(raw.order, "settings.order", [
      "random",
      "fixed",
    ]);
  }

  if ("level" in raw) {
    if (raw.level === null) {
      patch.level = null;
    } else {
      patch.level = readOptionalInt(raw.level, "settings.level", {
        min: 0,
        max: 100,
      });
    }
  }

  if (Object.keys(raw).length > 0 && Object.keys(patch).length === 0) {
    throw HttpError.badRequest("settings contains no recognized fields");
  }

  return patch;
}

export function parseCreateTestInput(value: unknown): CreateTestInput {
  const body = requireRecord(value);

  return {
    name: readString(body.name, "name", { max: 200 }),
    subjectId: readUuid(body.subjectId, "subjectId"),
    classId: readUuid(body.classId, "classId"),
    term: readTerm(body.term ?? 1, "term"),
    week: readEnum(body.week, "week", WEEKS, true),
    type: readEnum(body.type, "type", testTypes, true),
    timeLimitSeconds:
      body.timeLimitSeconds === undefined
        ? 45 * 60
        : readInt(body.timeLimitSeconds, "timeLimitSeconds", {
            min: 1,
            max: 86_400,
          }),
    assignedAt: readDate(body.assignedAt, "assignedAt"),
    expiresAt: readDate(body.expiresAt, "expiresAt"),
    instructions: readString(body.instructions, "instructions", { max: 5000 }),
  };
}

export function parseUpdateTestInput(value: unknown): UpdateTestInput {
  const body = requireRecord(value);
  const input: UpdateTestInput = {};

  if ("name" in body) {
    input.name = readString(body.name, "name", { required: true, max: 200 });
  }
  if ("subjectId" in body) {
    input.subjectId = readUuid(body.subjectId, "subjectId");
  }
  if ("classId" in body) {
    input.classId = readUuid(body.classId, "classId");
  }
  if ("term" in body) {
    input.term = readTerm(body.term, "term");
  }
  if ("week" in body) {
    input.week = readEnum(body.week, "week", WEEKS, true);
  }
  if ("type" in body) {
    input.type = readEnum(body.type, "type", testTypes, true);
  }
  if ("timeLimitSeconds" in body) {
    input.timeLimitSeconds = readInt(body.timeLimitSeconds, "timeLimitSeconds", {
      min: 1,
      max: 86_400,
    });
  }
  if ("assignedAt" in body) {
    input.assignedAt = readDateOrNull(body.assignedAt, "assignedAt");
  }
  if ("expiresAt" in body) {
    input.expiresAt = readDateOrNull(body.expiresAt, "expiresAt");
  }
  if ("instructions" in body) {
    input.instructions = readString(body.instructions, "instructions", {
      max: 5000,
    });
  }

  if (Object.keys(input).length === 0) {
    throw HttpError.badRequest("No updatable fields were provided");
  }

  return input;
}

export function parseSettingsUpdateInput(value: unknown): SettingsUpdateInput {
  const body = requireRecord(value);
  const input: SettingsUpdateInput = {
    settings: parseSettingsPatch(body.settings),
  };

  if ("assignedAt" in body) {
    input.assignedAt = readDateOrNull(body.assignedAt, "assignedAt");
  }
  if ("expiresAt" in body) {
    input.expiresAt = readDateOrNull(body.expiresAt, "expiresAt");
  }
  if ("timeLimitSeconds" in body) {
    input.timeLimitSeconds = readInt(body.timeLimitSeconds, "timeLimitSeconds", {
      min: 1,
      max: 86_400,
    });
  }
  if ("instructions" in body) {
    input.instructions = readString(body.instructions, "instructions", {
      max: 5000,
    });
  }

  if (
    Object.keys(input.settings).length === 0 &&
    input.assignedAt === undefined &&
    input.expiresAt === undefined &&
    input.timeLimitSeconds === undefined &&
    input.instructions === undefined
  ) {
    throw HttpError.badRequest("No updatable fields were provided");
  }

  return input;
}

export function parseAssignTestInput(value: unknown): AssignTestInput {
  const body = requireRecord(value);
  const input: AssignTestInput = {};

  if ("classId" in body) {
    input.classId = readUuid(body.classId, "classId");
  }
  if ("assignedAt" in body) {
    input.assignedAt = readDate(body.assignedAt, "assignedAt");
  }
  if ("expiresAt" in body) {
    input.expiresAt = readDateOrNull(body.expiresAt, "expiresAt");
  }

  return input;
}

function parsePassage(value: unknown, path: string): PassageInput {
  const raw = requireRecord(value, path);
  return {
    title: readString(raw.title, `${path}.title`, { max: 160 }),
    content: readString(raw.content, `${path}.content`, {
      required: true,
      max: 10_000,
    }),
  };
}

export function parsePassagesInput(value: unknown): PassageInput[] {
  const body = requireRecord(value);
  const passages = readArray(body.passages, "passages", {
    max: MAX_PASSAGES,
  });
  return passages.map((passage, index) =>
    parsePassage(passage, `passages[${index}]`),
  );
}

function parseObjectiveQuestion(
  value: unknown,
  path: string,
): ObjectiveQuestionInput {
  const raw = requireRecord(value, path);
  const mode =
    raw.mode === undefined
      ? "standard"
      : readEnum(raw.mode, `${path}.mode`, questionModes, true);
  const prompt = readString(raw.prompt, `${path}.prompt`, { max: 5000 });
  const gapPrompt = readString(raw.gapPrompt, `${path}.gapPrompt`, {
    max: 1000,
  });
  const underlineText = readString(raw.underlineText, `${path}.underlineText`, {
    max: 240,
  });
  const imageUrl = readString(raw.imageUrl, `${path}.imageUrl`, { max: 2048 });
  const marks =
    raw.marks === undefined
      ? 1
      : readInt(raw.marks, `${path}.marks`, { min: 1, max: MAX_MARKS });

  if (mode === "standard" && prompt.length === 0) {
    throw HttpError.badRequest(`${path}.prompt is required for standard mode`);
  }
  if (mode === "gap" && gapPrompt.length === 0) {
    throw HttpError.badRequest(`${path}.gapPrompt is required for gap mode`);
  }
  if (mode === "rich") {
    if (prompt.length === 0) {
      throw HttpError.badRequest(`${path}.prompt is required for rich mode`);
    }
    if (underlineText.length === 0) {
      throw HttpError.badRequest(
        `${path}.underlineText is required for rich mode`,
      );
    }
  }

  const rawOptions = readArray(raw.options, `${path}.options`, {
    required: true,
    max: 4,
  });
  if (rawOptions.length < 2) {
    throw HttpError.badRequest(`${path}.options must contain 2 to 4 options`);
  }

  const options = rawOptions.map((option, index) => {
    const optionRaw = requireRecord(option, `${path}.options[${index}]`);
    return {
      label: readString(optionRaw.label, `${path}.options[${index}].label`, {
        required: true,
        max: 500,
      }),
      isCorrect:
        readOptionalBoolean(
          optionRaw.isCorrect,
          `${path}.options[${index}].isCorrect`,
        ) ?? false,
    };
  });

  const correctCount = options.filter((option) => option.isCorrect).length;
  if (correctCount !== 1) {
    throw HttpError.badRequest(
      `${path}.options must contain exactly one correct option`,
    );
  }

  return { mode, prompt, gapPrompt, underlineText, imageUrl, marks, options };
}

function parseNestedQuestion(
  value: unknown,
  path: string,
): TheoryNestedQuestionInput {
  const raw = requireRecord(value, path);
  return {
    prompt: readString(raw.prompt, `${path}.prompt`, {
      required: true,
      max: 5000,
    }),
    imageUrl: readString(raw.imageUrl, `${path}.imageUrl`, { max: 2048 }),
    marks:
      raw.marks === undefined
        ? 1
        : readInt(raw.marks, `${path}.marks`, { min: 1, max: MAX_MARKS }),
  };
}

function parseSubQuestion(
  value: unknown,
  path: string,
): TheorySubQuestionInput {
  const raw = requireRecord(value, path);
  const nestedRaw = readArray(raw.nestedQuestions, `${path}.nestedQuestions`, {
    max: MAX_NESTED_QUESTIONS,
  });

  return {
    prompt: readString(raw.prompt, `${path}.prompt`, {
      required: true,
      max: 5000,
    }),
    imageUrl: readString(raw.imageUrl, `${path}.imageUrl`, { max: 2048 }),
    multiline:
      readOptionalBoolean(raw.multiline, `${path}.multiline`) ?? false,
    marks:
      raw.marks === undefined
        ? 1
        : readInt(raw.marks, `${path}.marks`, { min: 1, max: MAX_MARKS }),
    nestedQuestions: nestedRaw.map((nested, index) =>
      parseNestedQuestion(nested, `${path}.nestedQuestions[${index}]`),
    ),
  };
}

function parseTheoryQuestion(
  value: unknown,
  path: string,
): TheoryQuestionInput {
  const raw = requireRecord(value, path);
  const subRaw = readArray(raw.subQuestions, `${path}.subQuestions`, {
    max: MAX_SUB_QUESTIONS,
  });

  return {
    prompt: readString(raw.prompt, `${path}.prompt`, {
      required: true,
      max: 5000,
    }),
    imageUrl: readString(raw.imageUrl, `${path}.imageUrl`, { max: 2048 }),
    marks:
      raw.marks === undefined
        ? 1
        : readInt(raw.marks, `${path}.marks`, { min: 1, max: MAX_MARKS }),
    subQuestions: subRaw.map((sub, index) =>
      parseSubQuestion(sub, `${path}.subQuestions[${index}]`),
    ),
  };
}

export function parseQuestionsBundle(value: unknown): QuestionsBundleInput {
  const body = requireRecord(value);

  const passages = readArray(body.passages, "passages", {
    max: MAX_PASSAGES,
  }).map((passage, index) => parsePassage(passage, `passages[${index}]`));

  const objectiveQuestions = readArray(
    body.objectiveQuestions,
    "objectiveQuestions",
    { max: MAX_OBJECTIVE_QUESTIONS },
  ).map((question, index) =>
    parseObjectiveQuestion(question, `objectiveQuestions[${index}]`),
  );

  const theoryQuestions = readArray(
    body.theoryQuestions,
    "theoryQuestions",
    { max: MAX_THEORY_QUESTIONS },
  ).map((question, index) =>
    parseTheoryQuestion(question, `theoryQuestions[${index}]`),
  );

  return { passages, objectiveQuestions, theoryQuestions };
}

export function parseCsvObjectiveRow(
  cells: string[],
  path: string,
): ObjectiveQuestionInput {
  const trimmed = cells.map((cell) => cell.trim());
  const looksLikeImageColumn =
    trimmed.length > 5 &&
    ((trimmed[5]?.length ?? 0) > 0 ||
      trimmed[1] === "" ||
      /^(https?:\/\/|\/|data:image\/)/i.test(trimmed[1] ?? "") ||
      /\.(png|jpe?g|gif|webp)([?#].*)?$/i.test(trimmed[1] ?? ""));

  const [
    prompt = "",
    imageUrl = "",
    correct = "",
    option2 = "",
    option3 = "",
    option4 = "",
  ] = looksLikeImageColumn
    ? trimmed
    : [trimmed[0] ?? "", "", trimmed[1] ?? "", trimmed[2] ?? "", trimmed[3] ?? "", trimmed[4] ?? ""];
  const labels = [correct, option2, option3, option4].filter(
    (label) => label.length > 0,
  );

  if (prompt.length === 0) {
    throw HttpError.badRequest(`${path}: question prompt is required`);
  }
  if (correct.length === 0) {
    throw HttpError.badRequest(`${path}: correct answer is required`);
  }
  if (labels.length < 2) {
    throw HttpError.badRequest(
      `${path}: at least one alternative option is required`,
    );
  }

  return {
    mode: "standard",
    prompt: readString(prompt, `${path}.prompt`, { max: 5000 }),
    gapPrompt: "",
    underlineText: "",
    imageUrl: readString(imageUrl, `${path}.imageUrl`, { max: 2048 }),
    marks: 1,
    options: [
      { label: readString(correct, `${path}.correct`, { max: 500 }), isCorrect: true },
      ...labels
        .slice(1)
        .map((label) => ({ label: readString(label, `${path}.option`, { max: 500 }), isCorrect: false })),
    ],
  };
}

export function checkDateRange(
  assignedAt: Date | null | undefined,
  expiresAt: Date | null | undefined,
): void {
  if (assignedAt && expiresAt && expiresAt.getTime() <= assignedAt.getTime()) {
    throw HttpError.badRequest("expiresAt must be after assignedAt");
  }
}

export function parseListFilters(query: Record<string, unknown>): {
  subjectId?: string;
  classId?: string;
  term?: number;
  status?: "draft" | "pending_approval" | "approved" | "ongoing" | "completed" | "archived";
  type?: "objective" | "theory";
} {
  const filters: {
    subjectId?: string;
    classId?: string;
    term?: number;
    status?: "draft" | "pending_approval" | "approved" | "ongoing" | "completed" | "archived";
    type?: "objective" | "theory";
  } = {};

  if (typeof query.subjectId === "string" && query.subjectId.length > 0) {
    filters.subjectId = readUuid(query.subjectId, "subjectId");
  }
  if (typeof query.classId === "string" && query.classId.length > 0) {
    filters.classId = readUuid(query.classId, "classId");
  }
  if (typeof query.term === "string" && query.term.length > 0) {
    filters.term = readTerm(query.term, "term");
  }
  if (typeof query.status === "string" && query.status.length > 0) {
    filters.status = readEnum(query.status, "status", [
      "draft",
      "pending_approval",
      "approved",
      "ongoing",
      "completed",
      "archived",
    ]);
  }
  if (typeof query.type === "string" && query.type.length > 0) {
    filters.type = readEnum(query.type, "type", testTypes);
  }

  return filters;
}
