import { HttpError } from "./http-error";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function requireRecord(
  value: unknown,
  field = "body",
): Record<string, unknown> {
  if (!isRecord(value)) {
    throw HttpError.badRequest(`${field} must be an object`);
  }
  return value;
}

interface StringOptions {
  min?: number;
  max?: number;
  required?: boolean;
}

export function readString(
  value: unknown,
  field: string,
  options: StringOptions = {},
): string {
  const { min = 0, max, required = false } = options;

  if (value === undefined || value === null) {
    if (required) throw HttpError.badRequest(`${field} is required`);
    return "";
  }

  if (typeof value !== "string") {
    throw HttpError.badRequest(`${field} must be a string`);
  }

  const trimmed = value.trim();

  if (required && trimmed.length === 0) {
    throw HttpError.badRequest(`${field} is required`);
  }

  if (trimmed.length < min) {
    throw HttpError.badRequest(
      `${field} must be at least ${min} character${min === 1 ? "" : "s"}`,
    );
  }

  if (max !== undefined && trimmed.length > max) {
    throw HttpError.badRequest(`${field} must be at most ${max} characters`);
  }

  return trimmed;
}

export function readOptionalString(
  value: unknown,
  field: string,
  options: StringOptions = {},
): string | undefined {
  if (value === undefined) return undefined;
  return readString(value, field, options);
}

interface IntOptions {
  min?: number;
  max?: number;
  required?: boolean;
}

export function readInt(
  value: unknown,
  field: string,
  options: IntOptions = {},
): number {
  const { min, max, required = false } = options;

  if (value === undefined || value === null) {
    if (required) throw HttpError.badRequest(`${field} is required`);
    throw HttpError.badRequest(`${field} must be an integer`);
  }

  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw HttpError.badRequest(`${field} must be an integer`);
  }

  if (min !== undefined && value < min) {
    throw HttpError.badRequest(`${field} must be at least ${min}`);
  }

  if (max !== undefined && value > max) {
    throw HttpError.badRequest(`${field} must be at most ${max}`);
  }

  return value;
}

export function readOptionalInt(
  value: unknown,
  field: string,
  options: IntOptions = {},
): number | undefined {
  if (value === undefined) return undefined;
  return readInt(value, field, options);
}

export function readBoolean(
  value: unknown,
  field: string,
  required = false,
): boolean {
  if (value === undefined || value === null) {
    if (required) throw HttpError.badRequest(`${field} is required`);
    throw HttpError.badRequest(`${field} must be a boolean`);
  }

  if (typeof value !== "boolean") {
    throw HttpError.badRequest(`${field} must be a boolean`);
  }

  return value;
}

export function readOptionalBoolean(
  value: unknown,
  field: string,
): boolean | undefined {
  if (value === undefined) return undefined;
  return readBoolean(value, field);
}

export function readEnum<const T extends readonly string[]>(
  value: unknown,
  field: string,
  allowed: T,
  required = false,
): T[number] {
  if (value === undefined || value === null) {
    if (required) throw HttpError.badRequest(`${field} is required`);
    throw HttpError.badRequest(`${field} is required`);
  }

  if (typeof value !== "string" || !allowed.includes(value)) {
    throw HttpError.badRequest(
      `${field} must be one of: ${allowed.join(", ")}`,
    );
  }

  return value as T[number];
}

export function readOptionalEnum<const T extends readonly string[]>(
  value: unknown,
  field: string,
  allowed: T,
): T[number] | undefined {
  if (value === undefined) return undefined;
  return readEnum(value, field, allowed);
}

export function readUuid(
  value: unknown,
  field: string,
  required = true,
): string {
  if (value === undefined || value === null || value === "") {
    if (required) throw HttpError.badRequest(`${field} is required`);
    return "";
  }

  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw HttpError.badRequest(`${field} must be a valid id`);
  }

  return value;
}

export function readDate(
  value: unknown,
  field: string,
  required = false,
): Date | undefined {
  if (value === undefined || value === null || value === "") {
    if (required) throw HttpError.badRequest(`${field} is required`);
    return undefined;
  }

  const parsed = value instanceof Date ? value : new Date(String(value));

  if (Number.isNaN(parsed.getTime())) {
    throw HttpError.badRequest(`${field} must be a valid date`);
  }

  return parsed;
}

export function readArray(
  value: unknown,
  field: string,
  options: { max?: number; required?: boolean } = {},
): unknown[] {
  const { max, required = false } = options;

  if (value === undefined || value === null) {
    if (required) throw HttpError.badRequest(`${field} must be an array`);
    return [];
  }

  if (!Array.isArray(value)) {
    throw HttpError.badRequest(`${field} must be an array`);
  }

  if (max !== undefined && value.length > max) {
    throw HttpError.badRequest(`${field} must contain at most ${max} items`);
  }

  return value;
}
