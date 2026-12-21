import { apiRequest, buildQueryString } from "@/lib/api-client";
import type {
  AssignTestInput,
  CreateTestInput,
  PassageInput,
  QuestionsBundleInput,
  SettingsUpdateInput,
  TestBundleDto,
  TestDto,
  TestListFilters,
  UpdateTestInput,
} from "./test-types";

export type CsvImportResult = {
  imported: number;
  errors: string[];
  test: TestBundleDto;
};

export const tutorTestsService = {
  async listDesignTests(filters: TestListFilters = {}) {
    const payload = await apiRequest<{ tests: TestDto[] }>(
      `/tutor/design/tests${buildQueryString(filters)}`,
    );
    return payload.tests;
  },

  async createTest(input: Partial<CreateTestInput> & {
    subjectId: string;
    classId: string;
    week: string;
    type: CreateTestInput["type"];
  }) {
    const payload = await apiRequest<{ test: TestDto }>(
      "/tutor/design/tests",
      {
        method: "POST",
        body: {
          name: "",
          term: 1,
          timeLimitSeconds: 45 * 60,
          instructions: "",
          ...input,
        },
      },
    );
    return payload.test;
  },

  async getDesignTest(testId: string) {
    const payload = await apiRequest<{ test: TestBundleDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}`,
    );
    return payload.test;
  },

  async updateDesignTest(testId: string, input: UpdateTestInput) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}`,
      {
        method: "PATCH",
        body: input,
      },
    );
    return payload.test;
  },

  async deleteDesignTest(testId: string) {
    await apiRequest<void>(
      `/tutor/design/tests/${encodeURIComponent(testId)}`,
      { method: "DELETE" },
    );
  },

  async submitTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}/submit`,
      { method: "POST" },
    );
    return payload.test;
  },

  async duplicateDesignTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}/duplicate`,
      { method: "POST" },
    );
    return payload.test;
  },

  async replaceQuestions(testId: string, input: QuestionsBundleInput) {
    const payload = await apiRequest<{ test: TestBundleDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}/questions`,
      { method: "PUT", body: input },
    );
    return payload.test;
  },

  async replacePassages(testId: string, passages: PassageInput[]) {
    const payload = await apiRequest<{ test: TestBundleDto }>(
      `/tutor/design/tests/${encodeURIComponent(testId)}/passages`,
      { method: "PUT", body: { passages } },
    );
    return payload.test;
  },

  async importCsv(testId: string, csvText: string) {
    return apiRequest<CsvImportResult>(
      `/tutor/design/tests/${encodeURIComponent(testId)}/import`,
      {
        method: "POST",
        rawBody: csvText,
        contentType: "text/csv",
      },
    );
  },

  async listTests(filters: TestListFilters = {}) {
    const payload = await apiRequest<{ tests: TestDto[] }>(
      `/tutor/tests${buildQueryString(filters)}`,
    );
    return payload.tests;
  },

  async getTest(testId: string) {
    const payload = await apiRequest<{ test: TestBundleDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}`,
    );
    return payload.test;
  },

  async updateClassTest(testId: string, input: UpdateTestInput) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}`,
      { method: "PATCH", body: input },
    );
    return payload.test;
  },

  async deleteClassTest(testId: string) {
    await apiRequest<void>(
      `/tutor/tests/${encodeURIComponent(testId)}`,
      { method: "DELETE" },
    );
  },

  async submitClassTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}/submit`,
      { method: "POST" },
    );
    return payload.test;
  },

  async duplicateClassTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}/duplicate`,
      { method: "POST" },
    );
    return payload.test;
  },

  async replaceClassQuestions(testId: string, input: QuestionsBundleInput) {
    const payload = await apiRequest<{ test: TestBundleDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}/questions`,
      { method: "PUT", body: input },
    );
    return payload.test;
  },

  async updateTestSettings(testId: string, input: SettingsUpdateInput) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}/settings`,
      { method: "PATCH", body: input },
    );
    return payload.test;
  },

  async assignTest(testId: string, input: AssignTestInput = {}) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/tutor/tests/${encodeURIComponent(testId)}/assign`,
      { method: "POST", body: input },
    );
    return payload.test;
  },
};

export const adminTestsService = {
  async approveTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/admin/tests/${encodeURIComponent(testId)}/approve`,
      { method: "POST" },
    );
    return payload.test;
  },

  async rejectTest(testId: string) {
    const payload = await apiRequest<{ test: TestDto }>(
      `/admin/tests/${encodeURIComponent(testId)}/reject`,
      { method: "POST" },
    );
    return payload.test;
  },
};
