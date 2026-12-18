import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/async-handler";
import * as referenceService from "./service";

export const listSubjects = asyncHandler(
  async (_req: Request, res: Response) => {
    const subjects = await referenceService.listSubjects();
    res.json({ subjects });
  },
);

export const listClasses = asyncHandler(async (_req: Request, res: Response) => {
  const classes = await referenceService.listClasses();
  res.json({ classes });
});
