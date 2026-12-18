import type { RequestHandler } from "express";
import { authRepository } from "../modules/auth/repository";
import { verifyAccessToken } from "../modules/auth/service";
import { asyncHandler } from "../utils/async-handler";
import { HttpError } from "../utils/http-error";

export const requireAuth: RequestHandler = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw HttpError.unauthorized("Missing bearer token");
  }

  const payload = verifyAccessToken(header.slice("Bearer ".length).trim());
  const user = await authRepository.findById(payload.sub);

  if (!user) {
    throw HttpError.unauthorized("Account no longer exists");
  }

  const currentPasswordVersion = user.passwordChangedAt?.getTime() ?? 0;

  // Reject tokens issued before the password was last changed.
  if (payload.passwordVersion !== currentPasswordVersion) {
    throw HttpError.unauthorized(
      "Your session is no longer valid. Please sign in again.",
    );
  }

  req.user = { id: user.id, role: user.role };
  next();
});
