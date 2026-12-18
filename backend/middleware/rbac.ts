import type { UserRole } from "../db/schema";
import { HttpError } from "../utils/http-error";
import type { RequestHandler } from "express";

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(HttpError.unauthorized());
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(HttpError.forbidden());
      return;
    }

    next();
  };
}
