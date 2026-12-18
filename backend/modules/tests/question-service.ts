import { HttpError } from "../../utils/http-error";
import { parseCsvText } from "./csv";
import { questionRepository } from "./question-repository";
import { getAccessibleTestRow, getTestBundle, type Actor } from "./service";
import type { ObjectiveQuestionInput, TestBundleDto } from "./types";
import {
  parseCsvObjectiveRow,
  parsePassagesInput,
  parseQuestionsBundle,
} from "./validation";

const MAX_IMPORT_ROWS = 200;

async function assertEditableDraft(actor: Actor, testId: string) {
  const test = await getAccessibleTestRow(actor, testId);
  if (test.status !== "draft") {
    throw HttpError.conflict("Only draft tests can be edited");
  }
  return test;
}

export async function replaceQuestions(
  actor: Actor,
  testId: string,
  rawBody: unknown,
): Promise<TestBundleDto> {
  const input = parseQuestionsBundle(rawBody);
  await assertEditableDraft(actor, testId);
  await questionRepository.replaceBundle(testId, input);
  return getTestBundle(actor, testId);
}

export async function replacePassages(
  actor: Actor,
  testId: string,
  rawBody: unknown,
): Promise<TestBundleDto> {
  const passages = parsePassagesInput(rawBody);
  await assertEditableDraft(actor, testId);
  await questionRepository.replacePassages(testId, passages);
  return getTestBundle(actor, testId);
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
): Promise<CsvImportResult> {
  if (csvText.trim().length === 0) {
    throw HttpError.badRequest("CSV content is empty");
  }

  await assertEditableDraft(actor, testId);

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

  await questionRepository.appendObjectiveQuestions(testId, valid);
  const test = await getTestBundle(actor, testId);

  return { imported: valid.length, errors, test };
}
