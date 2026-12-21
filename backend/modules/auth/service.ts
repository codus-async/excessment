import { createHash, randomBytes } from "node:crypto";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { userRoles, type User, type UserRole } from "../../db/schema";
import {
  isBrevoEmailConfigured,
  sendPasswordResetEmail,
} from "../../integrations/brevo";
import { HttpError } from "../../utils/http-error";
import { hashPassword, verifyPassword } from "../../utils/password";
import { authRepository } from "./repository";

const PASSWORD_RESET_TTL_MINUTES = 30;
const PASSWORD_RESET_TTL_MS = PASSWORD_RESET_TTL_MINUTES * 60 * 1000;
const PASSWORD_MAX_LENGTH = 1024;
const AUTH_USER_CACHE_TTL_MS = 30_000;
const AUTH_USER_CACHE_MAX_ENTRIES = 1_000;

interface CachedAuthUser {
  user: User | null;
  expiresAt: number;
}

// Short-lived cache so authenticated requests do not pay a database round trip
// just to resolve the user. Invalidated immediately on password changes.
const authUserCache = new Map<string, CachedAuthUser>();

export async function getAuthUserById(id: string): Promise<User | null> {
  const now = Date.now();
  const cached = authUserCache.get(id);

  if (cached && cached.expiresAt > now) {
    return cached.user;
  }

  const user = (await authRepository.findById(id)) ?? null;

  if (authUserCache.size >= AUTH_USER_CACHE_MAX_ENTRIES) {
    for (const [key, entry] of authUserCache) {
      if (entry.expiresAt <= now) authUserCache.delete(key);
    }
    if (authUserCache.size >= AUTH_USER_CACHE_MAX_ENTRIES) {
      const oldestKey = authUserCache.keys().next().value;
      if (oldestKey !== undefined) authUserCache.delete(oldestKey);
    }
  }

  authUserCache.set(id, { user, expiresAt: now + AUTH_USER_CACHE_TTL_MS });
  return user;
}

export function invalidateAuthUserCache(id: string): void {
  authUserCache.delete(id);
}

interface RegisterInput {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
}

interface LoginInput {
  email?: unknown;
  password?: unknown;
}

interface ForgotPasswordInput {
  email?: unknown;
}

interface ResetPasswordInput {
  token?: unknown;
  password?: unknown;
}

interface AccessTokenPayload extends JwtPayload {
  role?: unknown;
  passwordVersion?: unknown;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export interface PasswordResetRequestResult {
  resetUrl?: string;
}

export interface VerifiedAccessToken {
  sub: string;
  role: UserRole;
  passwordVersion: number;
}

function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (userRoles as readonly string[]).includes(value)
  );
}

function requireString(
  value: unknown,
  field: string,
  maxLength = 255,
): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw HttpError.badRequest(`${field} is required`);
  }

  const trimmed = value.trim();

  if (trimmed.length > maxLength) {
    throw HttpError.badRequest(
      `${field} must be at most ${maxLength} characters`,
    );
  }

  return trimmed;
}

function normalizeEmail(value: unknown): string {
  const email = requireString(value, "email").toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw HttpError.badRequest("A valid email address is required");
  }

  return email;
}

function validateNewPassword(value: unknown): string {
  const password = requireString(value, "password", PASSWORD_MAX_LENGTH);
  const missing: string[] = [];

  if (password.length < 8) missing.push("at least 8 characters");
  if (!/[A-Z]/.test(password)) missing.push("an uppercase letter");
  if (!/[a-z]/.test(password)) missing.push("a lowercase letter");
  if (!/\d/.test(password)) missing.push("a number");
  if (!/[^A-Za-z0-9]/.test(password)) missing.push("a special character");

  if (missing.length > 0) {
    throw HttpError.badRequest(`Password must include ${missing.join(", ")}`);
  }

  return password;
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function invalidResetTokenError() {
  return HttpError.badRequest(
    "This reset link is invalid or has expired. Request a new link and try again.",
  );
}

function buildPasswordResetUrl(token: string): string {
  const url = new URL("/auth/reset-password", env.clientOrigin);
  url.searchParams.set("token", token);
  return url.toString();
}

function buildPasswordResetPath(token: string): string {
  const url = new URL(buildPasswordResetUrl(token));
  return `${url.pathname}${url.search}`;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function getPasswordVersion(user: Pick<User, "passwordChangedAt">): number {
  return user.passwordChangedAt?.getTime() ?? 0;
}

function signToken(user: User): string {
  const options: SignOptions = {
    subject: user.id,
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };

  // Embedding the password-change version lets requireAuth reject tokens from
  // before a reset without relying on second-resolution JWT timestamps.
  return jwt.sign(
    { role: user.role, passwordVersion: getPasswordVersion(user) },
    env.jwtSecret,
    options,
  );
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const fullName = requireString(input.fullName, "fullName", 120);
  const email = normalizeEmail(input.email);
  const password = validateNewPassword(input.password);

  const existing = await authRepository.findByEmail(email);

  if (existing) {
    throw new HttpError(409, "An account with this email already exists");
  }

  // Self-registration always creates a student account. Staff accounts are
  // provisioned separately (for example by the seed script or an admin API).
  const user = await authRepository.create({
    fullName,
    email,
    passwordHash: await hashPassword(password),
    role: "student",
  });

  return { user: toPublicUser(user), token: signToken(user) };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  const password = requireString(input.password, "password", PASSWORD_MAX_LENGTH);

  const user = await authRepository.findByEmail(email);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw HttpError.unauthorized("Invalid email or password");
  }

  return { user: toPublicUser(user), token: signToken(user) };
}

export async function requestPasswordReset(
  input: ForgotPasswordInput,
): Promise<PasswordResetRequestResult> {
  const email = normalizeEmail(input.email);
  const user = await authRepository.findByEmail(email);

  // Always respond the same way so the endpoint does not reveal whether an
  // account exists for this email address.
  if (!user) {
    return {};
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashResetToken(token);

  await authRepository.createPasswordResetToken({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
  });

  if (!isBrevoEmailConfigured()) {
    if (env.isProduction) {
      throw new Error("Brevo password reset email is not configured");
    }

    // Local development fallback when Brevo credentials are not set.
    logger.warn(
      { userId: user.id },
      "Brevo is not configured; returning development password reset link",
    );
    return { resetUrl: buildPasswordResetPath(token) };
  }

  try {
    await sendPasswordResetEmail({
      to: user.email,
      resetUrl: buildPasswordResetUrl(token),
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
    });
  } catch (error) {
    // Preserve the generic response so callers cannot distinguish existing
    // accounts, and remove the unusable token created for this request.
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : undefined;

    logger.error(
      {
        userId: user.id,
        status,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      "Failed to send password reset email via Brevo",
    );

    try {
      await authRepository.deletePasswordResetTokenByHash(tokenHash);
    } catch (cleanupError) {
      logger.error(
        {
          userId: user.id,
          error:
            cleanupError instanceof Error
              ? cleanupError.message
              : "Unknown error",
        },
        "Failed to remove password reset token after email failure",
      );
    }

    return {};
  }

  return {};
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const token = requireString(input.token, "token", 512);
  const password = validateNewPassword(input.password);
  const record = await authRepository.findPasswordResetToken(
    hashResetToken(token),
  );

  if (!record) {
    throw invalidResetTokenError();
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    await authRepository.deletePasswordResetToken(record.id);
    throw invalidResetTokenError();
  }

  const passwordHash = await hashPassword(password);
  const changedAt = new Date();

  const updated = await authRepository.consumePasswordResetToken({
    tokenId: record.id,
    userId: record.userId,
    passwordHash,
    changedAt,
  });

  if (!updated) {
    throw invalidResetTokenError();
  }

  invalidateAuthUserCache(record.userId);
}

export async function getCurrentUser(id: string): Promise<PublicUser> {
  const user = await getAuthUserById(id);

  if (!user) {
    throw HttpError.unauthorized("Account no longer exists");
  }

  return toPublicUser(user);
}

export function verifyAccessToken(token: string): VerifiedAccessToken {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    if (typeof decoded === "string" || !decoded.sub) {
      throw HttpError.unauthorized("Invalid access token");
    }

    const payload = decoded as AccessTokenPayload;
    const role = payload.role;

    if (!isUserRole(role)) {
      throw HttpError.unauthorized("Invalid access token");
    }

    return {
      sub: decoded.sub,
      role,
      passwordVersion:
        typeof payload.passwordVersion === "number"
          ? payload.passwordVersion
          : 0,
    };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw HttpError.unauthorized("Invalid or expired access token");
  }
}
