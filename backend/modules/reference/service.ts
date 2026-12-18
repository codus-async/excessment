import type { Class, Subject } from "../../db/schema";
import { referenceRepository } from "./repository";

export interface PublicSubject {
  id: string;
  name: string;
  code: string;
}

export interface PublicClass {
  id: string;
  name: string;
}

function toPublicSubject(subject: Subject): PublicSubject {
  return { id: subject.id, name: subject.name, code: subject.code };
}

function toPublicClass(classRow: Class): PublicClass {
  return { id: classRow.id, name: classRow.name };
}

export async function listSubjects(): Promise<PublicSubject[]> {
  const subjects = await referenceRepository.listSubjects();
  return subjects.map(toPublicSubject);
}

export async function listClasses(): Promise<PublicClass[]> {
  const classes = await referenceRepository.listClasses();
  return classes.map(toPublicClass);
}
