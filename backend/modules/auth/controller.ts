import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/async-handler";
import { HttpError } from "../../utils/http-error";
import * as authService from "./service";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body ?? {});
  res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body ?? {});
  res.json(result);
});

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.requestPasswordReset(req.body ?? {});
    res.json({
      message:
        "If an account matches that email, a password reset link has been sent.",
      ...(result.resetUrl ? { resetUrl: result.resetUrl } : {}),
    });
  },
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    await authService.resetPassword(req.body ?? {});
    res.json({
      message:
        "Your password has been updated. Sign in with your new password.",
    });
  },
);

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw HttpError.unauthorized();
  }

  const user = await authService.getCurrentUser(req.user.id);
  res.json({ user });
});
