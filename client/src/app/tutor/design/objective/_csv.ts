import { createBlankQuestion, type ObjectiveQuestion } from "./_data";

export type ObjectiveCsvParseResult = {
  questions: ObjectiveQuestion[];
  errors: string[];
};

function parseCsvText(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];

    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") {
        index += 1;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function readRow(
  cells: string[],
  index: number,
  headerIndexes?: Record<string, number>,
): Omit<ObjectiveQuestion, "id"> {
  let prompt = "";
  let imageUrl = "";
  let correct = "";
  let option2 = "";
  let option3 = "";
  let option4 = "";

  if (headerIndexes) {
    const get = (name: string) => {
      const column = headerIndexes[name];
      return column === undefined ? "" : (cells[column] ?? "").trim();
    };
    prompt = get("question") || get("prompt");
    correct = get("correct") || get("correctanswer");
    option2 = get("option2");
    option3 = get("option3");
    option4 = get("option4");
    imageUrl = get("image") || get("imageurl");
  } else {
    const trimmed = cells.map((cell) => cell.trim());
    const looksLikeImageColumn =
      trimmed.length > 5 &&
      ((trimmed[5]?.length ?? 0) > 0 ||
        trimmed[1] === "" ||
        /^(https?:\/\/|\/|data:image\/)/i.test(trimmed[1] ?? "") ||
        /\.(png|jpe?g|gif|webp)([?#].*)?$/i.test(trimmed[1] ?? ""));

    if (looksLikeImageColumn) {
      [
        prompt = "",
        imageUrl = "",
        correct = "",
        option2 = "",
        option3 = "",
        option4 = "",
      ] = trimmed;
    } else {
      [prompt = "", correct = "", option2 = "", option3 = "", option4 = ""] =
        [trimmed[0] ?? "", trimmed[1] ?? "", trimmed[2] ?? "", trimmed[3] ?? "", trimmed[4] ?? ""];
    }
  }

  const rowLabel = `Row ${index + 1}`;
  if (!prompt) {
    throw new Error(`${rowLabel}: question prompt is required.`);
  }
  if (!correct) {
    throw new Error(`${rowLabel}: correct answer is required.`);
  }
  const alternatives = [option2, option3, option4].filter(Boolean);
  if (alternatives.length === 0) {
    throw new Error(`${rowLabel}: at least one alternative option is required.`);
  }

  return {
    mode: "standard",
    text: prompt,
    gapPrompt: "",
    underlineText: "",
    imageUrl,
    imageName: "",
    marks: 1,
    correctAnswer: correct,
    option2,
    option3,
    option4,
  };
}

export function parseObjectiveCsv(text: string): ObjectiveCsvParseResult {
  const rows = parseCsvText(text);
  if (rows.length === 0) {
    return { questions: [], errors: ["CSV content is empty."] };
  }

  const firstCell = normalizeHeader(rows[0]?.[0] ?? "");
  const hasHeader = firstCell === "prompt" || firstCell === "question";
  const dataRows = hasHeader ? rows.slice(1) : rows;

  if (dataRows.length === 0) {
    return { questions: [], errors: ["CSV file has no question rows."] };
  }

  let headerIndexes: Record<string, number> | undefined;
  if (hasHeader) {
    headerIndexes = {};
    (rows[0] ?? []).forEach((cell, column) => {
      const key = normalizeHeader(cell);
      if (key && headerIndexes && headerIndexes[key] === undefined) {
        headerIndexes[key] = column;
      }
    });
  }

  const questions: ObjectiveQuestion[] = [];
  const errors: string[] = [];
  const stamp = Date.now();

  dataRows.forEach((cells, index) => {
    try {
      const mapped = readRow(cells, index, headerIndexes);
      questions.push({
        ...createBlankQuestion(index + 1, "standard"),
        ...mapped,
        id: `csv-${stamp}-${index}`,
      });
    } catch (error) {
      errors.push(
        error instanceof Error ? error.message : "Invalid CSV row.",
      );
    }
  });

  if (questions.length === 0) {
    return {
      questions: [],
      errors: errors.length > 0 ? errors : ["No valid questions found in CSV."],
    };
  }

  return { questions, errors };
}
