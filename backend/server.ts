import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { pool } from "./db";

const POOL_WARM_CONNECTIONS = 6;

// Opening a connection to serverless/remote Postgres can take seconds. Do it
// in the background at boot so the first user requests see a warm pool.
async function warmDatabasePool() {
  try {
    await Promise.all(
      Array.from({ length: POOL_WARM_CONNECTIONS }, async () => {
        const client = await pool.connect();
        try {
          await client.query("SELECT 1");
        } finally {
          client.release();
        }
      }),
    );
    logger.info(
      { connections: POOL_WARM_CONNECTIONS },
      "database pool warmed",
    );
  } catch (error) {
    logger.warn({ err: error }, "failed to warm database pool");
  }
}

const server = app.listen(env.port, () => {
  logger.info(
    { port: env.port, environment: env.nodeEnv },
    "excessment backend listening",
  );
  void warmDatabasePool();
});

let isShuttingDown = false;

async function shutdown(signal: NodeJS.Signals) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info({ signal }, "shutting down");

  server.close(async () => {
    try {
      await pool.end();
    } catch (error) {
      logger.error({ err: error }, "failed to close the database pool");
    }

    process.exit(0);
  });

  setTimeout(() => {
    logger.error("forced shutdown after timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "unhandled promise rejection");
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "uncaught exception");
  process.exit(1);
});
