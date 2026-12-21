import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { pool } from "./db";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { apiRateLimiter } from "./middleware/rate-limit";
import { authRouter } from "./modules/auth";
import { referenceRouter } from "./modules/reference";
import { adminTestsRouter, tutorTestsRouter } from "./modules/tests";
import { uploadsDirectory, uploadsRouter } from "./modules/uploads";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  app.use(
    pinoHttp({
      logger,
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          'res.headers["set-cookie"]',
        ],
        censor: "[redacted]",
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(apiRateLimiter);

  app.get("/", (_req, res) => {
    res.json({
      name: "excessment-backend",
      version: "1.0.0",
      status: "ok",
    });
  });

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/health/db", async (_req, res, next) => {
    try {
      await pool.query("SELECT 1");
      res.json({ status: "ok" });
    } catch (error) {
      next(error);
    }
  });

  app.use(
    "/uploads",
    express.static(uploadsDirectory, {
      maxAge: "7d",
      setHeaders(res) {
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      },
    }),
  );

  app.use("/api/auth", authRouter);
  app.use("/api", referenceRouter);
  app.use("/api/uploads", uploadsRouter);
  app.use("/api/tutor", tutorTestsRouter);
  app.use("/api/admin", adminTestsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
