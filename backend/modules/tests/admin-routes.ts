import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireRole } from "../../middleware/rbac";
import * as controller from "./controller";

export const adminTestsRouter = Router();

adminTestsRouter.use(requireAuth, requireRole("admin"));
adminTestsRouter.post("/tests/:testId/approve", controller.approveTest);
adminTestsRouter.post("/tests/:testId/reject", controller.rejectTest);
