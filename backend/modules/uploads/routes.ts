import express, { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireRole } from "../../middleware/rbac";
import * as controller from "./controller";

export const uploadsRouter = Router();

uploadsRouter.post(
  "/images",
  requireAuth,
  requireRole("tutor", "admin"),
  express.raw({ type: "image/*", limit: "5mb" }),
  controller.uploadImage,
);
