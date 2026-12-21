import { HttpError } from "../../utils/http-error";
import { parseCsvText } from "./csv";
import { questionRepository } from "./question-repository";
import {
  buildTestBundle,
  getAccessibleTestWithNames,
  type Actor,
} from "./service";
import type { TestWithNames } from "./repository";
import type {
  ObjectiveQuestionInput,
  TestBundleDto,
  TestKind,
} from "./types";
import {
  parseCsvObjectiveRow,
  parsePassagesInput,
  parseQuestionsBundle,
} from "./validation";

const MAX_IMPORT_ROWS = 200;

async function assertEditable(
  actor: Actor,
  testId: string,
  kind: TestKind,
): Promise<TestWithNames> {
  const row = await getAccessibleTestWithNames(actor, testId, kind);
  if (kind === "class" && row.test.status !== "draft") {
    throw HttpError.conflict("Only draft tests can be edited");
  }
  return row;
}

export async function replaceQuestions(
  actor: Actor,
  testId: string,
  rawBody: unknown,
  kind: TestKind = "design",
): Promise<TestBundleDto> {
  const input = parseQuestionsBundle(rawBody);
  const row = await assertEditable(actor, testId, kind);
  const updated = await questionRepository.replaceBundle(testId, input);
  return buildTestBundle({ ...row, test: updated });
}

export async function replacePassages(
  actor: Actor,
  testId: string,
  rawBody: unknown,
  kind: TestKind = "design",
): Promise<TestBundleDto> {
  const passages = parsePassagesInput(rawBody);
  const row = await assertEditable(actor, testId, kind);
  const updated = await questionRepository.replacePassages(testId, passages);
  return buildTestBundle({ ...row, test: updated });
}

export interface CsvImportResult {
  imported: number;
  errors: string[];
  test: TestBundleDto;
}

export async function importCsvQuestions(
  actor: Actor,
  testId: string,
  csvText: string,
  kind: TestKind = "design",
): Promise<CsvImportResult> {
  if (csvText.trim().length === 0) {
    throw HttpError.badRequest("CSV content is empty");
  }

  const row = await assertEditable(actor, testId, kind);

  const rows = parseCsvText(csvText);
  if (rows.length === 0) {
    throw HttpError.badRequest("CSV content is empty");
  }

  const firstCell = rows[0]?.[0]?.trim().toLowerCase() ?? "";
  const hasHeader = firstCell === "prompt" || firstCell === "question";
  const dataRows = hasHeader ? rows.slice(1) : rows;

  if (dataRows.length === 0) {
    throw HttpError.badRequest("CSV file has no question rows");
  }
  if (dataRows.length > MAX_IMPORT_ROWS) {
    throw HttpError.badRequest(
      `CSV file can contain at most ${MAX_IMPORT_ROWS} question rows`,
    );
  }

  const valid: ObjectiveQuestionInput[] = [];
  const errors: string[] = [];

  dataRows.forEach((cells, index) => {
    const rowNumber = index + (hasHeader ? 2 : 1);
    try {
      valid.push(parseCsvObjectiveRow(cells, `Row ${rowNumber}`));
    } catch (error) {
      if (error instanceof HttpError) {
        errors.push(error.message);
      } else {
        throw error;
      }
    }
  });

  if (valid.length === 0) {
    throw HttpError.badRequest("No valid questions found in CSV", errors);
  }

  const updated = await questionRepository.appendObjectiveQuestions(testId, valid);
  const test = await buildTestBundle({ ...row, test: updated });

  return { imported: valid.length, errors, test };
}
