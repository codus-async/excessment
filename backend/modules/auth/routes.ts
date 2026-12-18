import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import {
  authRateLimiter,
  passwordResetRateLimiter,
} from "../../middleware/rate-limit";
import * as authController from "./controller";

export const authRouter = Router();

authRouter.post("/register", authRateLimiter, authController.register);
authRouter.post("/login", authRateLimiter, authController.login);
authRouter.post(
  "/forgot-password",
  passwordResetRateLimiter,
  authController.forgotPassword,
);
authRouter.post(
  "/reset-password",
  passwordResetRateLimiter,
  authController.resetPassword,
);
authRouter.get("/me", requireAuth, authController.me);
