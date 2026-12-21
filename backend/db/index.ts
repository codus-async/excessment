import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env";
import { logger } from "../config/logger";
import * as schema from "./schema";

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  // Keep connections alive between requests; the default 10s idle timeout
  // forces a fresh TLS handshake (seconds on remote/serverless Postgres).
  idleTimeoutMillis: 300_000,
  connectionTimeoutMillis: 15_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
});

// Idle connections can be dropped by the server/pooler (for example Neon
// suspends idle computes). Without a listener, pg-pool forwards that as an
// unhandled 'error' event and crashes the process.
pool.on("error", (error) => {
  logger.warn({ err: error }, "discarded idle database client after error");
});

export const db = drizzle(pool, { schema });
