import type { ErrorRequestHandler, RequestHandler } from "express";
import { env } from "../config/env";
import { HttpError } from "../utils/http-error";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const isHttpError = error instanceof HttpError;
  const isPayloadTooLarge =
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    (error as { type?: unknown }).type === "entity.too.large";
  const status = isHttpError ? error.status : isPayloadTooLarge ? 413 : 500;
  const message = isHttpError
    ? error.message
    : isPayloadTooLarge
      ? "Uploaded file is too large"
      : "Internal server error";

  req.log.error({ err: error }, "request failed");

  res.status(status).json({
    error: {
      message,
      ...(isHttpError && error.details !== undefined
        ? { details: error.details }
        : {}),
      ...(!env.isProduction && status === 500 && error instanceof Error
        ? { stack: error.stack }
        : {}),
    },
  });
};
