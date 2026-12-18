import express, { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireRole } from "../../middleware/rbac";
import * as controller from "./controller";

export const tutorTestsRouter = Router();

tutorTestsRouter.use(requireAuth, requireRole("tutor", "admin"));

// Design / authoring
tutorTestsRouter.get("/design/tests", controller.listDesignTests);
tutorTestsRouter.post("/design/tests", controller.createTest);
tutorTestsRouter.get("/design/tests/:testId", controller.getTest);
tutorTestsRouter.patch("/design/tests/:testId", controller.updateTest);
tutorTestsRouter.delete("/design/tests/:testId", controller.deleteTest);
tutorTestsRouter.post("/design/tests/:testId/submit", controller.submitTest);
tutorTestsRouter.put(
  "/design/tests/:testId/questions",
  controller.replaceQuestions,
);
tutorTestsRouter.put(
  "/design/tests/:testId/passages",
  controller.replacePassages,
);
tutorTestsRouter.post(
  "/design/tests/:testId/import",
  express.text({ type: ["text/csv", "text/plain"], limit: "1mb" }),
  controller.importQuestions,
);

// Test management
tutorTestsRouter.get("/tests", controller.listTests);
tutorTestsRouter.get("/tests/:testId", controller.getTest);
tutorTestsRouter.patch("/tests/:testId/settings", controller.updateTestSettings);
tutorTestsRouter.post("/tests/:testId/assign", controller.assignTest);
