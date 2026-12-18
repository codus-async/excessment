import { asc, eq, inArray } from "drizzle-orm";
import { db } from "../../db";
import {
  objectiveQuestionOptions,
  objectiveQuestions,
  passages,
  tests,
  theoryNestedQuestions,
  theoryQuestions,
  theorySubQuestions,
} from "../../db/schema";
import type {
  ObjectiveOptionDto,
  ObjectiveQuestionDto,
  ObjectiveQuestionInput,
  PassageDto,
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

export const questionRepository = {
  async findBundle(testId: string): Promise<QuestionsBundleDtoType> {
    const [passageRows, objectiveRows, theoryRows] = await Promise.all([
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
    ]);

    const objectiveIds = objectiveRows.map((question) => question.id);
    const theoryIds = theoryRows.map((question) => question.id);

    const [optionRows, subRows] = await Promise.all([
      objectiveIds.length > 0
        ? db
            .select()
            .from(objectiveQuestionOptions)
            .where(inArray(objectiveQuestionOptions.questionId, objectiveIds))
            .orderBy(asc(objectiveQuestionOptions.position))
        : Promise.resolve([]),
      theoryIds.length > 0
        ? db
            .select()
            .from(theorySubQuestions)
            .where(inArray(theorySubQuestions.questionId, theoryIds))
            .orderBy(asc(theorySubQuestions.position))
        : Promise.resolve([]),
    ]);

    const subIds = subRows.map((sub) => sub.id);
    const nestedRows =
      subIds.length > 0
        ? await db
            .select()
            .from(theoryNestedQuestions)
            .where(inArray(theoryNestedQuestions.subQuestionId, subIds))
            .orderBy(asc(theoryNestedQuestions.position))
        : [];

    const optionsByQuestion = new Map<string, ObjectiveOptionDto[]>();
    for (const option of optionRows) {
      const list = optionsByQuestion.get(option.questionId) ?? [];
      list.push({
        id: option.id,
        position: option.position,
        label: option.label,
        isCorrect: option.isCorrect,
      });
      optionsByQuestion.set(option.questionId, list);
    }

    const nestedBySub = new Map<string, TheoryNestedQuestionDto[]>();
    for (const nested of nestedRows) {
      const list = nestedBySub.get(nested.subQuestionId) ?? [];
      list.push({
        id: nested.id,
        position: nested.position,
        prompt: nested.prompt,
        imageUrl: nested.imageUrl,
        marks: nested.marks,
      });
      nestedBySub.set(nested.subQuestionId, list);
    }

    const subsByQuestion = new Map<string, TheorySubQuestionDto[]>();
    for (const sub of subRows) {
      const list = subsByQuestion.get(sub.questionId) ?? [];
      list.push({
        id: sub.id,
        position: sub.position,
        prompt: sub.prompt,
        imageUrl: sub.imageUrl,
        multiline: sub.multiline,
        marks: sub.marks,
        nestedQuestions: nestedBySub.get(sub.id) ?? [],
      });
      subsByQuestion.set(sub.questionId, list);
    }

    return {
      passages: passageRows.map<PassageDto>((passage) => ({
        id: passage.id,
        position: passage.position,
        title: passage.title,
        content: passage.content,
      })),
      objectiveQuestions: objectiveRows.map<ObjectiveQuestionDto>((question) => ({
        id: question.id,
        position: question.position,
        mode: question.mode,
        prompt: question.prompt,
        gapPrompt: question.gapPrompt,
        underlineText: question.underlineText,
        imageUrl: question.imageUrl,
        marks: question.marks,
        options: optionsByQuestion.get(question.id) ?? [],
      })),
      theoryQuestions: theoryRows.map<TheoryQuestionDto>((question) => ({
        id: question.id,
        position: question.position,
        prompt: question.prompt,
        imageUrl: question.imageUrl,
        marks: question.marks,
        subQuestions: subsByQuestion.get(question.id) ?? [],
      })),
    };
  },

  async replaceBundle(
    testId: string,
    bundle: QuestionsBundleInput,
  ): Promise<void> {
    const questionCount =
      bundle.objectiveQuestions.length + bundle.theoryQuestions.length;

    await db.transaction(async (tx) => {
      await tx.delete(passages).where(eq(passages.testId, testId));
      await tx.delete(objectiveQuestions).where(eq(objectiveQuestions.testId, testId));
      await tx.delete(theoryQuestions).where(eq(theoryQuestions.testId, testId));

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

      for (const [index, question] of bundle.objectiveQuestions.entries()) {
        const [inserted] = await tx
          .insert(objectiveQuestions)
          .values({
            testId,
            position: index,
            mode: question.mode,
            prompt: question.prompt,
            gapPrompt: question.gapPrompt,
            underlineText: question.underlineText,
            imageUrl: question.imageUrl,
            marks: question.marks,
          })
          .returning({ id: objectiveQuestions.id });

        await tx.insert(objectiveQuestionOptions).values(
          question.options.map((option, optionIndex) => ({
            questionId: inserted.id,
            position: optionIndex,
            label: option.label,
            isCorrect: option.isCorrect,
          })),
        );
      }

      for (const [index, question] of bundle.theoryQuestions.entries()) {
        const [inserted] = await tx
          .insert(theoryQuestions)
          .values({
            testId,
            position: index,
            prompt: question.prompt,
            imageUrl: question.imageUrl,
            marks: question.marks,
          })
          .returning({ id: theoryQuestions.id });

        for (const [subIndex, sub] of question.subQuestions.entries()) {
          const [insertedSub] = await tx
            .insert(theorySubQuestions)
            .values({
              questionId: inserted.id,
              position: subIndex,
              prompt: sub.prompt,
              imageUrl: sub.imageUrl,
              multiline: sub.multiline,
              marks: sub.marks,
            })
            .returning({ id: theorySubQuestions.id });

          if (sub.nestedQuestions.length > 0) {
            await tx.insert(theoryNestedQuestions).values(
              sub.nestedQuestions.map((nested, nestedIndex) => ({
                subQuestionId: insertedSub.id,
                position: nestedIndex,
                prompt: nested.prompt,
                imageUrl: nested.imageUrl,
                marks: nested.marks,
              })),
            );
          }
        }
      }

      await tx
        .update(tests)
        .set({ questionCount, updatedAt: new Date() })
        .where(eq(tests.id, testId));
    });
  },

  async replacePassages(
    testId: string,
    passageInputs: PassageInput[],
  ): Promise<void> {
    await db.transaction(async (tx) => {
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

      await tx
        .update(tests)
        .set({ updatedAt: new Date() })
        .where(eq(tests.id, testId));
    });
  },

  async appendObjectiveQuestions(
    testId: string,
    questions: ObjectiveQuestionInput[],
  ): Promise<void> {
    await db.transaction(async (tx) => {
      const existingObjective = await tx
        .select({ id: objectiveQuestions.id })
        .from(objectiveQuestions)
        .where(eq(objectiveQuestions.testId, testId));
      const existingTheory = await tx
        .select({ id: theoryQuestions.id })
        .from(theoryQuestions)
        .where(eq(theoryQuestions.testId, testId));

      let position = existingObjective.length;

      for (const question of questions) {
        const [inserted] = await tx
          .insert(objectiveQuestions)
          .values({
            testId,
            position,
            mode: question.mode,
            prompt: question.prompt,
            gapPrompt: question.gapPrompt,
            underlineText: question.underlineText,
            imageUrl: question.imageUrl,
            marks: question.marks,
          })
          .returning({ id: objectiveQuestions.id });

        position += 1;

        await tx.insert(objectiveQuestionOptions).values(
          question.options.map((option, optionIndex) => ({
            questionId: inserted.id,
            position: optionIndex,
            label: option.label,
            isCorrect: option.isCorrect,
          })),
        );
      }

      await tx
        .update(tests)
        .set({
          questionCount:
            existingObjective.length + questions.length + existingTheory.length,
          updatedAt: new Date(),
        })
        .where(eq(tests.id, testId));
    });
  },
};
