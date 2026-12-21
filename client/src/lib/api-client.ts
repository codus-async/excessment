import { getStoredAccessToken } from "@/lib/auth/access-token";
import { AUTH_API_URL } from "@/lib/auth/auth-api-url";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiRequestOptions = {
  method?: string;
  body?: unknown;
  rawBody?: BodyInit;
  contentType?: string;
  token?: string;
};

type ErrorPayload = {
  error?: {
    message?: unknown;
    details?: unknown;
  };
};

function getApiErrorMessage(payload: unknown): {
  message: string | null;
  details: unknown;
} {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    return { message: null, details: undefined };
  }
  const error = (payload as ErrorPayload).error;
  if (error === null || typeof error !== "object") {
    return { message: null, details: undefined };
  }
  return {
    message: typeof error.message === "string" ? error.message : null,
    details: error.details,
  };
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers();
  headers.set("Accept", "application/json");

  const token = options.token ?? getStoredAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (options.rawBody !== undefined) {
    body = options.rawBody;
    headers.set("Content-Type", options.contentType ?? "application/octet-stream");
  } else if (options.body !== undefined) {
    body = JSON.stringify(options.body);
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${AUTH_API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error) {
      throw new ApiError(`Unable to reach the server: ${error.message}`);
    }
    throw error;
  }

  let payload: unknown = null;
  const text = await response.text();
  if (text.length > 0) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const { message, details } = getApiErrorMessage(payload);
    throw new ApiError(
      message ?? `The server returned status ${response.status}.`,
      response.status,
      details,
    );
  }

  return payload as T;
}

export function getApiErrorDetails(error: unknown): string[] {
  if (!(error instanceof ApiError)) return [];
  if (Array.isArray(error.details)) {
    return error.details.filter((item): item is string => typeof item === "string");
  }
  if (typeof error.details === "string") return [error.details];
  return [];
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export function buildQueryString(
  params: Record<string, string | number | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query.length > 0 ? `?${query}` : "";
}
