import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import {
  classes,
  subjects,
  tests,
  type NewTest,
  type Test,
} from "../../db/schema";
import type { TestListFilters } from "./types";

export interface TestWithNames {
  test: Test;
  subjectName: string | null;
  className: string | null;
}

export const testRepository = {
  async list(
    filters: TestListFilters,
    ownerId: string,
    includeAllOwners: boolean,
  ): Promise<TestWithNames[]> {
    const conditions = [];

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

  async findByIdWithNames(id: string): Promise<TestWithNames | undefined> {
    const [row] = await db
      .select({
        test: tests,
        subjectName: subjects.name,
        className: classes.name,
      })
      .from(tests)
      .leftJoin(subjects, eq(tests.subjectId, subjects.id))
      .leftJoin(classes, eq(tests.classId, classes.id))
      .where(eq(tests.id, id))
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

  async delete(id: string): Promise<void> {
    await db.delete(tests).where(eq(tests.id, id));
  },
};
