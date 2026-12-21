import { asc, eq, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  objectiveQuestionOptions,
  objectiveQuestions,
  passages,
  tests,
  theoryNestedQuestions,
  theoryQuestions,
  theorySubQuestions,
  type ObjectiveQuestion,
  type Passage,
  type Test,
  type TheoryQuestion,
} from "../../db/schema";
import type {
  ObjectiveOptionDto,
  ObjectiveQuestionDto,
  ObjectiveQuestionInput,
  PassageInput,
  QuestionsBundleInput,
  TestBundleDto,
  TheoryNestedQuestionDto,
  TheoryQuestionDto,
  TheorySubQuestionDto,
} from "./types";

export type QuestionsBundleDtoType = Pick<
  TestBundleDto,
  "passages" | "objectiveQuestions" | "theoryQuestions"
>;

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

interface OptionRow {
  id: string;
  questionId: string;
  position: number;
  label: string;
  isCorrect: boolean;
}

interface SubQuestionRow {
  id: string;
  questionId: string;
  position: number;
  prompt: string;
  imageUrl: string;
  multiline: boolean;
  marks: number;
}

interface NestedQuestionRow {
  id: string;
  subQuestionId: string;
  position: number;
  prompt: string;
  imageUrl: string;
  marks: number;
}

export interface BundleRows {
  passages: Passage[];
  objectiveQuestions: ObjectiveQuestion[];
  theoryQuestions: TheoryQuestion[];
  options: OptionRow[];
  subQuestions: SubQuestionRow[];
  nestedQuestions: NestedQuestionRow[];
}

function groupBy<T extends { id: string }>(
  rows: T[],
  getKey: (row: T) => string,
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const row of rows) {
    const key = getKey(row);
    const list = grouped.get(key);
    if (list) list.push(row);
    else grouped.set(key, [row]);
  }
  return grouped;
}

/**
 * Loads every question/passage row for a test in a single database round trip
 * wave. All joins filter by test id, so each query is independent of the ids
 * returned by the others.
 */
export async function loadBundleRows(testId: string): Promise<BundleRows> {
  const [
    passageRows,
    objectiveRows,
    theoryRows,
    optionRows,
    subRows,
    nestedRows,
  ] = await Promise.all([
    db
      .select()
      .from(passages)
      .where(eq(passages.testId, testId))
      .orderBy(asc(passages.position)),
    db
      .select()
      .from(objectiveQuestions)
      .where(eq(objectiveQuestions.testId, testId))
      .orderBy(asc(objectiveQuestions.position)),
    db
      .select()
      .from(theoryQuestions)
      .where(eq(theoryQuestions.testId, testId))
      .orderBy(asc(theoryQuestions.position)),
    db
      .select({
        id: objectiveQuestionOptions.id,
        questionId: objectiveQuestionOptions.questionId,
        position: objectiveQuestionOptions.position,
        label: objectiveQuestionOptions.label,
        isCorrect: objectiveQuestionOptions.isCorrect,
      })
      .from(objectiveQuestionOptions)
      .innerJoin(
        objectiveQuestions,
        eq(objectiveQuestionOptions.questionId, objectiveQuestions.id),
      )
      .where(eq(objectiveQuestions.testId, testId))
      .orderBy(asc(objectiveQuestionOptions.position)),
    db
      .select({
        id: theorySubQuestions.id,
        questionId: theorySubQuestions.questionId,
        position: theorySubQuestions.position,
        prompt: theorySubQuestions.prompt,
        imageUrl: theorySubQuestions.imageUrl,
        multiline: theorySubQuestions.multiline,
        marks: theorySubQuestions.marks,
      })
      .from(theorySubQuestions)
      .innerJoin(
        theoryQuestions,
        eq(theorySubQuestions.questionId, theoryQuestions.id),
      )
      .where(eq(theoryQuestions.testId, testId))
      .orderBy(asc(theorySubQuestions.position)),
    db
      .select({
        id: theoryNestedQuestions.id,
        subQuestionId: theoryNestedQuestions.subQuestionId,
        position: theoryNestedQuestions.position,
        prompt: theoryNestedQuestions.prompt,
        imageUrl: theoryNestedQuestions.imageUrl,
        marks: theoryNestedQuestions.marks,
      })
      .from(theoryNestedQuestions)
      .innerJoin(
        theorySubQuestions,
        eq(theoryNestedQuestions.subQuestionId, theorySubQuestions.id),
      )
      .innerJoin(
        theoryQuestions,
        eq(theorySubQuestions.questionId, theoryQuestions.id),
      )
      .where(eq(theoryQuestions.testId, testId))
      .orderBy(asc(theoryNestedQuestions.position)),
  ]);

  return {
    passages: passageRows,
    objectiveQuestions: objectiveRows,
    theoryQuestions: theoryRows,
    options: optionRows,
    subQuestions: subRows,
    nestedQuestions: nestedRows,
  };
}

/**
 * Clones pre-loaded bundle rows into another test using a fixed number of bulk
 * statements instead of one insert per question/option/sub-question.
 */
export async function cloneSourceWithTx(
  tx: DbTransaction,
  source: BundleRows,
  targetTestId: string,
): Promise<number> {
  if (source.passages.length > 0) {
    await tx.insert(passages).values(
      source.passages.map((passage, index) => ({
        testId: targetTestId,
        position: index,
        title: passage.title,
        content: passage.content,
      })),
    );
  }

  if (source.objectiveQuestions.length > 0) {
    const insertedQuestions = await tx
      .insert(objectiveQuestions)
      .values(
        source.objectiveQuestions.map((question, index) => ({
          testId: targetTestId,
          position: index,
          mode: question.mode,
          prompt: question.prompt,
          gapPrompt: question.gapPrompt,
          underlineText: question.underlineText,
          imageUrl: question.imageUrl,
          marks: question.marks,
        })),
      )
      .returning({ id: objectiveQuestions.id, position: objectiveQuestions.position });

    const newIdByIndex = new Map(
      insertedQuestions.map((row) => [row.position, row.id]),
    );
    const optionsByQuestion = groupBy(source.options, (option) => option.questionId);
    const optionValues = [];

    for (const [index, question] of source.objectiveQuestions.entries()) {
      const newQuestionId = newIdByIndex.get(index);
      if (!newQuestionId) continue;

      for (const option of optionsByQuestion.get(question.id) ?? []) {
        optionValues.push({
          questionId: newQuestionId,
          position: option.position,
          label: option.label,
          isCorrect: option.isCorrect,
        });
      }
    }

    if (optionValues.length > 0) {
      await tx.insert(objectiveQuestionOptions).values(optionValues);
    }
  }

  if (source.theoryQuestions.length > 0) {
    const insertedTheory = await tx
      .insert(theoryQuestions)
      .values(
        source.theoryQuestions.map((question, index) => ({
          testId: targetTestId,
          position: index,
          prompt: question.prompt,
          imageUrl: question.imageUrl,
          marks: question.marks,
        })),
      )
      .returning({ id: theoryQuestions.id, position: theoryQuestions.position });

    const newTheoryIdByIndex = new Map(
      insertedTheory.map((row) => [row.position, row.id]),
    );
    const subsByQuestion = groupBy(
      source.subQuestions,
      (sub) => sub.questionId,
    );

    const subValues = [];
    const subKeyBySourceId = new Map<string, string>();

    for (const [questionIndex, question] of source.theoryQuestions.entries()) {
      const newQuestionId = newTheoryIdByIndex.get(questionIndex);
      if (!newQuestionId) continue;

      const subs = subsByQuestion.get(question.id) ?? [];
      for (const [subIndex, sub] of subs.entries()) {
        subValues.push({
          questionId: newQuestionId,
          position: subIndex,
          prompt: sub.prompt,
          imageUrl: sub.imageUrl,
          multiline: sub.multiline,
          marks: sub.marks,
        });
        subKeyBySourceId.set(sub.id, `${newQuestionId}:${subIndex}`);
      }
    }

    if (subValues.length > 0) {
      const insertedSubs = await tx
        .insert(theorySubQuestions)
        .values(subValues)
        .returning({
          id: theorySubQuestions.id,
          questionId: theorySubQuestions.questionId,
          position: theorySubQuestions.position,
        });

      const newSubIdByKey = new Map(
        insertedSubs.map((row) => [`${row.questionId}:${row.position}`, row.id]),
      );
      const nestedBySub = groupBy(
        source.nestedQuestions,
        (nested) => nested.subQuestionId,
      );
      const nestedValues = [];

      for (const [sourceSubId, key] of subKeyBySourceId) {
        const newSubId = newSubIdByKey.get(key);
        if (!newSubId) continue;

        for (const nested of nestedBySub.get(sourceSubId) ?? []) {
          nestedValues.push({
            subQuestionId: newSubId,
            position: nested.position,
            prompt: nested.prompt,
            imageUrl: nested.imageUrl,
            marks: nested.marks,
          });
        }
      }

      if (nestedValues.length > 0) {
        await tx.insert(theoryNestedQuestions).values(nestedValues);
      }
    }
  }

  return source.objectiveQuestions.length + source.theoryQuestions.length;
}

export const questionRepository = {
  async findBundle(testId: string): Promise<QuestionsBundleDtoType> {
    const rows = await loadBundleRows(testId);

    const optionsByQuestion = new Map<string, ObjectiveOptionDto[]>();
    for (const option of rows.options) {
      const dto: ObjectiveOptionDto = {
        id: option.id,
        position: option.position,
        label: option.label,
        isCorrect: option.isCorrect,
      };
      const list = optionsByQuestion.get(option.questionId);
      if (list) list.push(dto);
      else optionsByQuestion.set(option.questionId, [dto]);
    }

    const nestedBySub = new Map<string, TheoryNestedQuestionDto[]>();
    for (const nested of rows.nestedQuestions) {
      const dto: TheoryNestedQuestionDto = {
        id: nested.id,
        position: nested.position,
        prompt: nested.prompt,
        imageUrl: nested.imageUrl,
        marks: nested.marks,
      };
      const list = nestedBySub.get(nested.subQuestionId);
      if (list) list.push(dto);
      else nestedBySub.set(nested.subQuestionId, [dto]);
    }

    const subsByQuestion = new Map<string, TheorySubQuestionDto[]>();
    for (const sub of rows.subQuestions) {
      const dto: TheorySubQuestionDto = {
        id: sub.id,
        position: sub.position,
        prompt: sub.prompt,
        imageUrl: sub.imageUrl,
        multiline: sub.multiline,
        marks: sub.marks,
        nestedQuestions: nestedBySub.get(sub.id) ?? [],
      };
      const list = subsByQuestion.get(sub.questionId);
      if (list) list.push(dto);
      else subsByQuestion.set(sub.questionId, [dto]);
    }

    return {
      passages: rows.passages.map((passage) => ({
        id: passage.id,
        position: passage.position,
        title: passage.title,
        content: passage.content,
      })),
      objectiveQuestions: rows.objectiveQuestions.map<ObjectiveQuestionDto>(
        (question) => ({
          id: question.id,
          position: question.position,
          mode: question.mode,
          prompt: question.prompt,
          gapPrompt: question.gapPrompt,
          underlineText: question.underlineText,
          imageUrl: question.imageUrl,
          marks: question.marks,
          options: optionsByQuestion.get(question.id) ?? [],
        }),
      ),
      theoryQuestions: rows.theoryQuestions.map<TheoryQuestionDto>(
        (question) => ({
          id: question.id,
          position: question.position,
          prompt: question.prompt,
          imageUrl: question.imageUrl,
          marks: question.marks,
          subQuestions: subsByQuestion.get(question.id) ?? [],
        }),
      ),
    };
  },

  async replaceBundle(
    testId: string,
    bundle: QuestionsBundleInput,
  ): Promise<Test> {
    const questionCount =
      bundle.objectiveQuestions.length + bundle.theoryQuestions.length;

    return db.transaction(async (tx) => {
      // One statement clears all old passages/questions (options, sub-questions
      // and nested questions are removed by ON DELETE CASCADE).
      await tx.execute(sql`
        WITH deleted_passages AS (
          DELETE FROM passages WHERE test_id = ${testId}
        ),
        deleted_objective AS (
          DELETE FROM objective_questions WHERE test_id = ${testId}
        ),
        deleted_theory AS (
          DELETE FROM theory_questions WHERE test_id = ${testId}
        )
        SELECT 1
      `);

      if (bundle.passages.length > 0) {
        await tx.insert(passages).values(
          bundle.passages.map((passage, index) => ({
            testId,
            position: index,
            title: passage.title,
            content: passage.content,
          })),
        );
      }

      if (bundle.objectiveQuestions.length > 0) {
        const insertedQuestions = await tx
          .insert(objectiveQuestions)
          .values(
            bundle.objectiveQuestions.map((question, index) => ({
              testId,
              position: index,
              mode: question.mode,
              prompt: question.prompt,
              gapPrompt: question.gapPrompt,
              underlineText: question.underlineText,
              imageUrl: question.imageUrl,
              marks: question.marks,
            })),
          )
          .returning({
            id: objectiveQuestions.id,
            position: objectiveQuestions.position,
          });

        const newIdByIndex = new Map(
          insertedQuestions.map((row) => [row.position, row.id]),
        );
        const optionValues = [];

        for (const [index, question] of bundle.objectiveQuestions.entries()) {
          const questionId = newIdByIndex.get(index);
          if (!questionId) continue;

          for (const [optionIndex, option] of question.options.entries()) {
            optionValues.push({
              questionId,
              position: optionIndex,
              label: option.label,
              isCorrect: option.isCorrect,
            });
          }
        }

        if (optionValues.length > 0) {
          await tx.insert(objectiveQuestionOptions).values(optionValues);
        }
      }

      if (bundle.theoryQuestions.length > 0) {
        const insertedTheory = await tx
          .insert(theoryQuestions)
          .values(
            bundle.theoryQuestions.map((question, index) => ({
              testId,
              position: index,
              prompt: question.prompt,
              imageUrl: question.imageUrl,
              marks: question.marks,
            })),
          )
          .returning({ id: theoryQuestions.id, position: theoryQuestions.position });

        const theoryIdByIndex = new Map(
          insertedTheory.map((row) => [row.position, row.id]),
        );
        const subValues = [];

        for (const [questionIndex, question] of bundle.theoryQuestions.entries()) {
          const questionId = theoryIdByIndex.get(questionIndex);
          if (!questionId) continue;

          for (const [subIndex, sub] of question.subQuestions.entries()) {
            subValues.push({
              questionId,
              position: subIndex,
              prompt: sub.prompt,
              imageUrl: sub.imageUrl,
              multiline: sub.multiline,
              marks: sub.marks,
            });
          }
        }

        if (subValues.length > 0) {
          const insertedSubs = await tx
            .insert(theorySubQuestions)
            .values(subValues)
            .returning({
              id: theorySubQuestions.id,
              questionId: theorySubQuestions.questionId,
              position: theorySubQuestions.position,
            });
          const newSubIdByKey = new Map(
            insertedSubs.map((row) => [
              `${row.questionId}:${row.position}`,
              row.id,
            ]),
          );
          const nestedValues = [];

          for (const [questionIndex, question] of bundle.theoryQuestions.entries()) {
            const questionId = theoryIdByIndex.get(questionIndex);
            if (!questionId) continue;

            for (const [subIndex, sub] of question.subQuestions.entries()) {
              const subQuestionId = newSubIdByKey.get(
                `${questionId}:${subIndex}`,
              );
              if (!subQuestionId) continue;

              for (const [nestedIndex, nested] of sub.nestedQuestions.entries()) {
                nestedValues.push({
                  subQuestionId,
                  position: nestedIndex,
                  prompt: nested.prompt,
                  imageUrl: nested.imageUrl,
                  marks: nested.marks,
                });
              }
            }
          }

          if (nestedValues.length > 0) {
            await tx.insert(theoryNestedQuestions).values(nestedValues);
          }
        }
      }

      const [updated] = await tx
        .update(tests)
        .set({ questionCount, updatedAt: new Date() })
        .where(eq(tests.id, testId))
        .returning();

      return updated;
    });
  },

  async replacePassages(
    testId: string,
    passageInputs: PassageInput[],
  ): Promise<Test> {
    return db.transaction(async (tx) => {
      await tx.delete(passages).where(eq(passages.testId, testId));

      if (passageInputs.length > 0) {
        await tx.insert(passages).values(
          passageInputs.map((passage, index) => ({
            testId,
            position: index,
            title: passage.title,
            content: passage.content,
          })),
        );
      }

      const [updated] = await tx
        .update(tests)
        .set({ updatedAt: new Date() })
        .where(eq(tests.id, testId))
        .returning();

      return updated;
    });
  },

  async appendObjectiveQuestions(
    testId: string,
    questions: ObjectiveQuestionInput[],
  ): Promise<Test> {
    return db.transaction(async (tx) => {
      const [countRow] = await tx
        .select({
          objective:
            sql<number>`(select count(*)::int from ${objectiveQuestions} where ${objectiveQuestions.testId} = ${testId})`,
          theory:
            sql<number>`(select count(*)::int from ${theoryQuestions} where ${theoryQuestions.testId} = ${testId})`,
        })
        .from(tests)
        .where(eq(tests.id, testId))
        .limit(1);

      const existingObjectiveCount = countRow?.objective ?? 0;
      const existingTheoryCount = countRow?.theory ?? 0;

      if (questions.length > 0) {
        const insertedQuestions = await tx
          .insert(objectiveQuestions)
          .values(
            questions.map((question, index) => ({
              testId,
              position: existingObjectiveCount + index,
              mode: question.mode,
              prompt: question.prompt,
              gapPrompt: question.gapPrompt,
              underlineText: question.underlineText,
              imageUrl: question.imageUrl,
              marks: question.marks,
            })),
          )
          .returning({
            id: objectiveQuestions.id,
            position: objectiveQuestions.position,
          });

        const newIdByPosition = new Map(
          insertedQuestions.map((row) => [row.position, row.id]),
        );
        const optionValues = [];

        for (const [index, question] of questions.entries()) {
          const questionId = newIdByPosition.get(
            existingObjectiveCount + index,
          );
          if (!questionId) continue;

          for (const [optionIndex, option] of question.options.entries()) {
            optionValues.push({
              questionId,
              position: optionIndex,
              label: option.label,
              isCorrect: option.isCorrect,
            });
          }
        }

        if (optionValues.length > 0) {
          await tx.insert(objectiveQuestionOptions).values(optionValues);
        }
      }

      const [updated] = await tx
        .update(tests)
        .set({
          questionCount:
            existingObjectiveCount + questions.length + existingTheoryCount,
          updatedAt: new Date(),
        })
        .where(eq(tests.id, testId))
        .returning();

      return updated;
    });
  },
};
