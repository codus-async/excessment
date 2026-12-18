import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";

function readNumber(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;

  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }

  return value;
}

function readJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;

  if (isProduction) {
    throw new Error("JWT_SECRET must be set in production");
  }

  console.warn(
    "[env] JWT_SECRET is not set. Falling back to an insecure development secret.",
  );
  return "dev-only-insecure-jwt-secret-change-me";
}

function readDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is required");
  }
  return url;
}

function readBrevoApiBaseUrl(): string {
  const raw = process.env.BREVO_API_BASE_URL?.trim();
  if (!raw) return "https://api.brevo.com/v3";

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("BREVO_API_BASE_URL must be a valid URL");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("BREVO_API_BASE_URL must use http or https");
  }

  return raw.replace(/\/+$/, "");
}

function readBrevoSenderName(): string {
  const name = process.env.BREVO_SENDER_NAME?.trim() || "Excessment";
  if (name.length > 70) {
    throw new Error("BREVO_SENDER_NAME must be at most 70 characters");
  }
  return name;
}

function readBrevoConfig(): {
  apiKey?: string;
  senderEmail?: string;
} {
  const apiKey = process.env.BREVO_API_KEY?.trim() || undefined;
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || undefined;

  if (Boolean(apiKey) !== Boolean(senderEmail)) {
    throw new Error(
      "BREVO_API_KEY and BREVO_SENDER_EMAIL must be set together",
    );
  }

  if (senderEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    throw new Error("BREVO_SENDER_EMAIL must be a valid email address");
  }

  if (isProduction && !apiKey) {
    throw new Error(
      "BREVO_API_KEY and BREVO_SENDER_EMAIL must be set in production",
    );
  }

  return { apiKey, senderEmail };
}

const brevoConfig = readBrevoConfig();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction,
  port: readNumber("PORT", 4000),
  databaseUrl: readDatabaseUrl(),
  jwtSecret: readJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_AT?.trim() || "7d",
  clientOrigin: process.env.CLIENT_ORIGIN?.trim() || "http://localhost:3000",
  brevoApiKey: brevoConfig.apiKey ?? null,
  brevoSenderEmail: brevoConfig.senderEmail ?? null,
  brevoSenderName: readBrevoSenderName(),
  brevoApiBaseUrl: readBrevoApiBaseUrl(),
  logLevel:
    process.env.LOG_LEVEL?.trim() || (isProduction ? "info" : "debug"),
} as const;
