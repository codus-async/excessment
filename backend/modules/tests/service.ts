import {
  defaultTestSettings,
  type Test,
  type TestKind,
  type UserRole,
} from "../../db/schema";
import { HttpError } from "../../utils/http-error";
import { referenceRepository } from "../reference/repository";
import { generateTestCode } from "./code";
import { questionRepository } from "./question-repository";
import { testRepository, type TestWithNames } from "./repository";
import type {
  AssignTestInput,
  CreateTestInput,
  SettingsUpdateInput,
  TestBundleDto,
  TestDto,
  TestListFilters,
  UpdateTestInput,
} from "./types";
import { checkDateRange } from "./validation";

export interface Actor {
  id: string;
  role: UserRole;
}

const LOCKED_STATUSES = new Set<Test["status"]>(["completed", "archived"]);

function toTestDto(row: TestWithNames): TestDto {
  const { test } = row;

  return {
    id: test.id,
    code: test.code,
    name: test.name,
    subjectId: test.subjectId,
    subjectName: row.subjectName,
    classId: test.classId,
    className: row.className,
    term: test.term,
    week: test.week,
    type: test.type,
    kind: test.kind,
    status: test.status,
    sourceDesignTestId: test.sourceDesignTestId,
    createdById: test.createdById,
    questionCount: test.questionCount,
    timeLimitSeconds: test.timeLimitSeconds,
    assignedAt: test.assignedAt,
    expiresAt: test.expiresAt,
    instructions: test.instructions,
    settings: { ...defaultTestSettings, ...(test.settings ?? {}) },
    createdAt: test.createdAt,
    updatedAt: test.updatedAt,
  };
}

export async function getAccessibleTestRow(
  actor: Actor,
  testId: string,
  kind?: TestKind,
): Promise<Test> {
  const row = await testRepository.findAccessibleWithNames(
    testId,
    kind,
    actor.role === "admin" ? undefined : actor.id,
  );

  if (!row) {
    throw HttpError.notFound("Test not found");
  }

  return row.test;
}

export async function getAccessibleTestWithNames(
  actor: Actor,
  testId: string,
  kind?: TestKind,
): Promise<TestWithNames> {
  const row = await testRepository.findAccessibleWithNames(
    testId,
    kind,
    actor.role === "admin" ? undefined : actor.id,
  );

  if (!row) {
    throw HttpError.notFound("Test not found");
  }

  return row;
}

export async function buildTestBundle(
  row: TestWithNames,
): Promise<TestBundleDto> {
  const bundle = await questionRepository.findBundle(row.test.id);
  return { ...toTestDto(row), ...bundle };
}

function generateUniqueCodeFromSet(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateTestCode();
    if (!existingCodes.has(code)) return code;
  }

  throw new Error("Unable to generate a unique test code");
}

async function generateUniqueCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateTestCode();
    const existing = await testRepository.findByCode(code);
    if (!existing) return code;
  }

  throw new Error("Unable to generate a unique test code");
}

export async function listDesignTests(
  actor: Actor,
  filters: TestListFilters,
): Promise<TestDto[]> {
  const rows = await testRepository.list(
    filters,
    actor.id,
    actor.role === "admin",
    "design",
  );
  return rows.map(toTestDto);
}

export async function listTests(
  actor: Actor,
  filters: TestListFilters,
): Promise<TestDto[]> {
  const rows = await testRepository.list(
    filters,
    actor.id,
    actor.role === "admin",
    "class",
  );
  return rows.map(toTestDto);
}

export async function getTestBundle(
  actor: Actor,
  testId: string,
  kind?: TestKind,
): Promise<TestBundleDto> {
  const row = await getAccessibleTestWithNames(actor, testId, kind);
  return buildTestBundle(row);
}

export async function createTest(
  actor: Actor,
  input: CreateTestInput,
): Promise<TestDto> {
  const [subject, classRow] = await Promise.all([
    referenceRepository.findSubjectById(input.subjectId),
    referenceRepository.findClassById(input.classId),
  ]);

  if (!subject) {
    throw HttpError.badRequest("Unknown subjectId");
  }
  if (!classRow) {
    throw HttpError.badRequest("Unknown classId");
  }

  checkDateRange(input.assignedAt ?? null, input.expiresAt ?? null);

  const name =
    input.name.length > 0 ? input.name : `${input.week} — ${subject.name}`;
  const code = await generateUniqueCode();

  const test = await testRepository.create({
    code,
    name,
    subjectId: input.subjectId,
    classId: input.classId,
    term: input.term,
    week: input.week,
    type: input.type,
    kind: "design",
    status: "draft",
    createdById: actor.id,
    timeLimitSeconds: input.timeLimitSeconds,
    assignedAt: input.assignedAt ?? null,
    expiresAt: input.expiresAt ?? null,
    instructions: input.instructions,
    settings: defaultTestSettings,
  });

  return toTestDto({
    test,
    subjectName: subject.name,
    className: classRow.name,
  });
}

function getDuplicateName(currentName: string, existingNames: string[]): string {
  const base = currentName.replace(/\s+\(Copy(?:\s+\d+)?\)$/i, "");
  const taken = new Set(existingNames);

  let candidate = `${base} (Copy)`;
  let counter = 2;
  while (taken.has(candidate)) {
    candidate = `${base} (Copy ${counter})`;
    counter += 1;
  }

  return candidate;
}

export async function duplicateDesignTest(
  actor: Actor,
  testId: string,
): Promise<TestDto> {
  const [row, existingRows] = await Promise.all([
    getAccessibleTestWithNames(actor, testId, "design"),
    testRepository.listNamesAndCodes(
      actor.id,
      actor.role === "admin",
      "design",
    ),
  ]);
  const name = getDuplicateName(
    row.test.name,
    existingRows.map((item) => item.name),
  );
  const code = generateUniqueCodeFromSet(
    new Set(existingRows.map((item) => item.code)),
  );
  const created = await testRepository.createDesignCopy(
    row.test,
    code,
    name,
    actor.id,
  );

  return toTestDto({
    test: created,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function duplicateClassTest(
  actor: Actor,
  testId: string,
): Promise<TestDto> {
  const [row, existingRows] = await Promise.all([
    getAccessibleTestWithNames(actor, testId, "class"),
    testRepository.listNamesAndCodes(
      actor.id,
      actor.role === "admin",
      "class",
    ),
  ]);
  const name = getDuplicateName(
    row.test.name,
    existingRows.map((item) => item.name),
  );
  const code = generateUniqueCodeFromSet(
    new Set(existingRows.map((item) => item.code)),
  );
  const created = await testRepository.createClassCopy(
    row.test,
    code,
    name,
    actor.id,
  );

  return toTestDto({
    test: created,
    subjectName: row.subjectName,
    className: row.className,
  });
}

async function updateTestForKind(
  actor: Actor,
  testId: string,
  input: UpdateTestInput,
  kind: TestKind,
): Promise<TestDto> {
  const row = await getAccessibleTestWithNames(actor, testId, kind);
  const { test } = row;

  if (kind === "class" && test.status !== "draft") {
    throw HttpError.conflict("Only draft tests can be edited");
  }

  if (input.type && input.type !== test.type && test.questionCount > 0) {
    throw HttpError.conflict(
      "Remove all questions before changing the test type",
    );
  }

  let subjectName = row.subjectName;
  if (input.subjectId && input.subjectId !== test.subjectId) {
    const subject = await referenceRepository.findSubjectById(input.subjectId);
    if (!subject) throw HttpError.badRequest("Unknown subjectId");
    subjectName = subject.name;
  }

  let className = row.className;
  if (input.classId && input.classId !== test.classId) {
    const classRow = await referenceRepository.findClassById(input.classId);
    if (!classRow) throw HttpError.badRequest("Unknown classId");
    className = classRow.name;
  }

  const assignedAt =
    input.assignedAt === undefined ? test.assignedAt : input.assignedAt;
  const expiresAt =
    input.expiresAt === undefined ? test.expiresAt : input.expiresAt;
  checkDateRange(assignedAt, expiresAt);

  const patch: Partial<Test> = {};

  if (input.name !== undefined) patch.name = input.name;
  if (input.subjectId !== undefined) patch.subjectId = input.subjectId;
  if (input.classId !== undefined) patch.classId = input.classId;
  if (input.term !== undefined) patch.term = input.term;
  if (input.week !== undefined) patch.week = input.week;
  if (input.type !== undefined) patch.type = input.type;
  if (input.timeLimitSeconds !== undefined) {
    patch.timeLimitSeconds = input.timeLimitSeconds;
  }
  if (input.instructions !== undefined) patch.instructions = input.instructions;
  patch.assignedAt = assignedAt;
  patch.expiresAt = expiresAt;

  const updated = await testRepository.update(testId, patch);

  if (!updated) {
    throw HttpError.notFound("Test not found");
  }

  return toTestDto({ test: updated, subjectName, className });
}

export function updateTest(
  actor: Actor,
  testId: string,
  input: UpdateTestInput,
): Promise<TestDto> {
  return updateTestForKind(actor, testId, input, "design");
}

export function updateClassTest(
  actor: Actor,
  testId: string,
  input: UpdateTestInput,
): Promise<TestDto> {
  return updateTestForKind(actor, testId, input, "class");
}

export async function deleteTest(actor: Actor, testId: string): Promise<void> {
  await getAccessibleTestRow(actor, testId, "design");
  await testRepository.delete(testId);
}

export async function deleteClassTest(
  actor: Actor,
  testId: string,
): Promise<void> {
  await getAccessibleTestRow(actor, testId, "class");
  await testRepository.delete(testId);
}

export async function submitTest(
  actor: Actor,
  testId: string,
): Promise<TestDto> {
  const row = await getAccessibleTestWithNames(actor, testId, "design");

  if (row.test.questionCount < 1) {
    throw HttpError.badRequest("Add at least one question before submitting");
  }

  const code = await generateUniqueCode();
  const created = await testRepository.createClassCopyFromDesign(
    row.test,
    code,
  );

  return toTestDto({
    test: created,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function submitClassTest(
  actor: Actor,
  testId: string,
): Promise<TestDto> {
  const row = await getAccessibleTestWithNames(actor, testId, "class");

  if (row.test.status !== "draft") {
    throw HttpError.conflict("Only draft tests can be submitted for approval");
  }

  if (row.test.questionCount < 1) {
    throw HttpError.badRequest("Add at least one question before submitting");
  }

  const updated = await testRepository.update(testId, {
    status: "pending_approval",
  });

  if (!updated) throw HttpError.notFound("Test not found");

  return toTestDto({
    test: updated,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function approveTest(testId: string): Promise<TestDto> {
  const row = await testRepository.findAccessibleWithNames(testId, "class");

  if (!row) {
    throw HttpError.notFound("Test not found");
  }

  if (row.test.status !== "pending_approval") {
    throw HttpError.conflict("Only tests pending approval can be approved");
  }

  const updated = await testRepository.update(testId, { status: "approved" });
  if (!updated) throw HttpError.notFound("Test not found");

  return toTestDto({
    test: updated,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function rejectTest(testId: string): Promise<TestDto> {
  const row = await testRepository.findAccessibleWithNames(testId, "class");

  if (!row) {
    throw HttpError.notFound("Test not found");
  }

  if (row.test.status !== "pending_approval") {
    throw HttpError.conflict("Only tests pending approval can be rejected");
  }

  const updated = await testRepository.update(testId, { status: "draft" });
  if (!updated) throw HttpError.notFound("Test not found");

  return toTestDto({
    test: updated,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function updateTestSettings(
  actor: Actor,
  testId: string,
  input: SettingsUpdateInput,
): Promise<TestDto> {
  const row = await getAccessibleTestWithNames(actor, testId, "class");
  const { test } = row;

  if (LOCKED_STATUSES.has(test.status)) {
    throw HttpError.conflict("Completed or archived tests cannot be modified");
  }

  const assignedAt =
    input.assignedAt === undefined ? test.assignedAt : input.assignedAt;
  const expiresAt =
    input.expiresAt === undefined ? test.expiresAt : input.expiresAt;
  checkDateRange(assignedAt, expiresAt);

  const patch: Partial<Test> = {
    settings: {
      ...defaultTestSettings,
      ...(test.settings ?? {}),
      ...input.settings,
    },
    assignedAt,
    expiresAt,
  };

  if (input.timeLimitSeconds !== undefined) {
    patch.timeLimitSeconds = input.timeLimitSeconds;
  }
  if (input.instructions !== undefined) {
    patch.instructions = input.instructions;
  }

  const updated = await testRepository.update(testId, patch);

  if (!updated) throw HttpError.notFound("Test not found");

  return toTestDto({
    test: updated,
    subjectName: row.subjectName,
    className: row.className,
  });
}

export async function assignTest(
  actor: Actor,
  testId: string,
  input: AssignTestInput,
): Promise<TestDto> {
  const row = await getAccessibleTestWithNames(actor, testId, "class");
  const { test } = row;

  if (test.status !== "approved" && test.status !== "ongoing") {
    throw HttpError.conflict("Test must be approved before it can be assigned");
  }

  let className = row.className;
  if (input.classId && input.classId !== test.classId) {
    const classRow = await referenceRepository.findClassById(input.classId);
    if (!classRow) throw HttpError.badRequest("Unknown classId");
    className = classRow.name;
  }

  const assignedAt = input.assignedAt ?? new Date();
  const expiresAt =
    input.expiresAt === undefined ? test.expiresAt : input.expiresAt;
  checkDateRange(assignedAt, expiresAt);

  const patch: Partial<Test> = {
    assignedAt,
    expiresAt,
    status: assignedAt.getTime() <= Date.now() ? "ongoing" : "approved",
  };
  if (input.classId !== undefined) patch.classId = input.classId;

  const updated = await testRepository.update(testId, patch);

  if (!updated) throw HttpError.notFound("Test not found");

  return toTestDto({
    test: updated,
    subjectName: row.subjectName,
    className,
  });
}
