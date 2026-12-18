import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import * as referenceController from "./controller";

export const referenceRouter = Router();

referenceRouter.get("/subjects", requireAuth, referenceController.listSubjects);
referenceRouter.get("/classes", requireAuth, referenceController.listClasses);
