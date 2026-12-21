import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import {
  classes,
  subjects,
  tests,
  type NewTest,
  type Test,
  type TestKind,
} from "../../db/schema";
import { cloneSourceWithTx, loadBundleRows } from "./question-repository";
import type { TestListFilters } from "./types";

export interface TestWithNames {
  test: Test;
  subjectName: string | null;
  className: string | null;
}

export interface TestNameAndCode {
  name: string;
  code: string;
}

export const testRepository = {
  async list(
    filters: TestListFilters,
    ownerId: string,
    includeAllOwners: boolean,
    kind: TestKind,
  ): Promise<TestWithNames[]> {
    const conditions = [eq(tests.kind, kind)];

    if (!includeAllOwners) {
      conditions.push(eq(tests.createdById, ownerId));
    }
    if (filters.subjectId) {
      conditions.push(eq(tests.subjectId, filters.subjectId));
    }
    if (filters.classId) {
      conditions.push(eq(tests.classId, filters.classId));
    }
    if (filters.term !== undefined) {
      conditions.push(eq(tests.term, filters.term));
    }
    if (filters.status) {
      conditions.push(eq(tests.status, filters.status));
    }
    if (filters.type) {
      conditions.push(eq(tests.type, filters.type));
    }

    const rows = await db
      .select({
        test: tests,
        subjectName: subjects.name,
        className: classes.name,
      })
      .from(tests)
      .leftJoin(subjects, eq(tests.subjectId, subjects.id))
      .leftJoin(classes, eq(tests.classId, classes.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(tests.updatedAt));

    return rows;
  },

  async listNamesAndCodes(
    ownerId: string,
    includeAllOwners: boolean,
    kind: TestKind,
  ): Promise<TestNameAndCode[]> {
    const conditions = [eq(tests.kind, kind)];

    if (!includeAllOwners) {
      conditions.push(eq(tests.createdById, ownerId));
    }

    return db
      .select({ name: tests.name, code: tests.code })
      .from(tests)
      .where(and(...conditions));
  },

  /**
   * Single query that fetches a test with its subject/class names while
   * enforcing the kind and ownership rules. `ownerId` is omitted for admins.
   */
  async findAccessibleWithNames(
    id: string,
    kind?: TestKind,
    ownerId?: string,
  ): Promise<TestWithNames | undefined> {
    const conditions = [eq(tests.id, id)];

    if (kind) {
      conditions.push(eq(tests.kind, kind));
    }
    if (ownerId) {
      conditions.push(eq(tests.createdById, ownerId));
    }

    const [row] = await db
      .select({
        test: tests,
        subjectName: subjects.name,
        className: classes.name,
      })
      .from(tests)
      .leftJoin(subjects, eq(tests.subjectId, subjects.id))
      .leftJoin(classes, eq(tests.classId, classes.id))
      .where(and(...conditions))
      .limit(1);

    return row;
  },

  findById(id: string) {
    return db.query.tests.findFirst({
      where: eq(tests.id, id),
    });
  },

  findByCode(code: string) {
    return db.query.tests.findFirst({
      where: eq(tests.code, code),
    });
  },

  async create(data: NewTest): Promise<Test> {
    const [row] = await db.insert(tests).values(data).returning();
    return row;
  },

  async update(id: string, patch: Partial<NewTest>): Promise<Test | undefined> {
    const [row] = await db
      .update(tests)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(tests.id, id))
      .returning();
    return row;
  },

  async createClassCopyFromDesign(design: Test, code: string): Promise<Test> {
    // Read the source bundle outside the transaction (parallel pool queries),
    // then copy it with a small fixed set of bulk statements.
    const source = await loadBundleRows(design.id);
    const questionCount =
      source.objectiveQuestions.length + source.theoryQuestions.length;

    return db.transaction(async (tx) => {
      const [created] = await tx
        .insert(tests)
        .values({
          code,
          name: design.name,
          subjectId: design.subjectId,
          classId: design.classId,
          term: design.term,
          week: design.week,
          type: design.type,
          kind: "class",
          status: "pending_approval",
          sourceDesignTestId: design.id,
          createdById: design.createdById,
          questionCount,
          timeLimitSeconds: design.timeLimitSeconds,
          assignedAt: design.assignedAt,
          expiresAt: design.expiresAt,
          instructions: design.instructions,
          settings: design.settings,
        })
        .returning();

      await cloneSourceWithTx(tx, source, created.id);
      return created;
    });
  },

  async createDesignCopy(
    source: Test,
    code: string,
    name: string,
    ownerId: string,
  ): Promise<Test> {
    const sourceBundle = await loadBundleRows(source.id);
    const questionCount =
      sourceBundle.objectiveQuestions.length +
      sourceBundle.theoryQuestions.length;

    return db.transaction(async (tx) => {
      const [created] = await tx
        .insert(tests)
        .values({
          code,
          name,
          subjectId: source.subjectId,
          classId: source.classId,
          term: source.term,
          week: source.week,
          type: source.type,
          kind: "design",
          status: "draft",
          sourceDesignTestId: null,
          createdById: ownerId,
          questionCount,
          timeLimitSeconds: source.timeLimitSeconds,
          assignedAt: source.assignedAt,
          expiresAt: source.expiresAt,
          instructions: source.instructions,
          settings: source.settings,
        })
        .returning();

      await cloneSourceWithTx(tx, sourceBundle, created.id);
      return created;
    });
  },

  async createClassCopy(
    source: Test,
    code: string,
    name: string,
    ownerId: string,
  ): Promise<Test> {
    const sourceBundle = await loadBundleRows(source.id);
    const questionCount =
      sourceBundle.objectiveQuestions.length +
      sourceBundle.theoryQuestions.length;

    return db.transaction(async (tx) => {
      const [created] = await tx
        .insert(tests)
        .values({
          code,
          name,
          subjectId: source.subjectId,
          classId: source.classId,
          term: source.term,
          week: source.week,
          type: source.type,
          kind: "class",
          status: "draft",
          sourceDesignTestId: null,
          createdById: ownerId,
          questionCount,
          timeLimitSeconds: source.timeLimitSeconds,
          assignedAt: source.assignedAt,
          expiresAt: source.expiresAt,
          instructions: source.instructions,
          settings: source.settings,
        })
        .returning();

      await cloneSourceWithTx(tx, sourceBundle, created.id);
      return created;
    });
  },

  async delete(id: string): Promise<void> {
    await db.delete(tests).where(eq(tests.id, id));
  },
};
