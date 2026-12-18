import { asc, eq } from "drizzle-orm";
import { db } from "../../db";
import { classes, subjects } from "../../db/schema";

export const referenceRepository = {
  listSubjects() {
    return db.query.subjects.findMany({
      orderBy: [asc(subjects.name)],
    });
  },

  listClasses() {
    return db.query.classes.findMany({
      orderBy: [asc(classes.name)],
    });
  },

  findSubjectById(id: string) {
    return db.query.subjects.findFirst({
      where: eq(subjects.id, id),
    });
  },

  findClassById(id: string) {
    return db.query.classes.findFirst({
      where: eq(classes.id, id),
    });
  },
};
