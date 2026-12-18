import { apiRequest } from "@/lib/api-client";

export type ReferenceSubject = {
  id: string;
  name: string;
  code: string;
};

export type ReferenceClass = {
  id: string;
  name: string;
};

export const referenceService = {
  async listSubjects() {
    const payload = await apiRequest<{ subjects: ReferenceSubject[] }>(
      "/subjects",
    );
    return payload.subjects;
  },

  async listClasses() {
    const payload = await apiRequest<{ classes: ReferenceClass[] }>(
      "/classes",
    );
    return payload.classes;
  },
};
