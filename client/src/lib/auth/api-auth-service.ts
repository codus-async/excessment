import type {
  AuthRole,
  AuthService,
  AuthUser,
} from "./auth-types";
import { AUTH_API_URL } from "./auth-api-url";

const ACCESS_TOKEN_STORAGE_KEY = "excessment.auth.access-token.v1";

type BackendRole = "student" | "tutor" | "admin";

type BackendUser = {
  id: string;
  fullName: string;
  email: string;
  role: BackendRole;
};

type AuthResponse = {
  user: BackendUser;
  token: string;
};

type CurrentUserResponse = {
  user: BackendUser;
};

type PasswordResetRequestResponse = {
  message: string;
  resetUrl?: string;
};

export class AuthServiceError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

export function createApiAuthService(): AuthService {
  return {
    async signIn({ email, password }) {
      getStorage().removeItem(ACCESS_TOKEN_STORAGE_KEY);
      const payload = await requestJson("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (!isAuthResponse(payload)) {
        throw new AuthServiceError(
          "The authentication service returned an invalid sign-in response.",
        );
      }

      const session = {
        accessToken: payload.token,
        user: toAuthUser(payload.user),
      };
      getStorage().setItem(ACCESS_TOKEN_STORAGE_KEY, session.accessToken);
      return session;
    },

    async getSession() {
      const storage = getStorage();
      const accessToken = storage.getItem(ACCESS_TOKEN_STORAGE_KEY);
      if (!accessToken) return null;

      try {
        const payload = await requestJson("/auth/me", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!isCurrentUserResponse(payload)) {
          throw new AuthServiceError(
            "The authentication service returned an invalid session response.",
          );
        }

        return {
          accessToken,
          user: toAuthUser(payload.user),
        };
      } catch (error) {
        if (error instanceof AuthServiceError && error.status === 401) {
          storage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
          return null;
        }
        throw error;
      }
    },

    async signOut() {
      getStorage().removeItem(ACCESS_TOKEN_STORAGE_KEY);
    },

    async requestPasswordReset(email) {
      const payload = await requestJson("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      if (!isPasswordResetRequestResponse(payload)) {
        throw new AuthServiceError(
          "The authentication service returned an invalid password reset response.",
        );
      }

      return payload.resetUrl ? { resetUrl: payload.resetUrl } : {};
    },

    async resetPassword({ token, password }) {
      const payload = await requestJson("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });

      if (!isRecord(payload) || typeof payload.message !== "string") {
        throw new AuthServiceError(
          "The authentication service returned an invalid password reset response.",
        );
      }
    },
  };
}

async function requestJson(
  path: string,
  init: RequestInit,
): Promise<unknown> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${AUTH_API_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers,
    });
  } catch (error) {
    if (error instanceof Error) {
      throw new AuthServiceError(
        `Unable to reach the authentication service: ${error.message}`,
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthServiceError(
      "The authentication service returned an invalid response.",
      response.status,
    );
  }

  if (!response.ok) {
    throw new AuthServiceError(
      getApiErrorMessage(payload) ??
        `The authentication service returned status ${response.status}.`,
      response.status,
    );
  }

  return payload;
}

function isAuthResponse(value: unknown): value is AuthResponse {
  return (
    isRecord(value) &&
    typeof value.token === "string" &&
    value.token.length > 0 &&
    isBackendUser(value.user)
  );
}

function isCurrentUserResponse(
  value: unknown,
): value is CurrentUserResponse {
  return isRecord(value) && isBackendUser(value.user);
}

function isPasswordResetRequestResponse(
  value: unknown,
): value is PasswordResetRequestResponse {
  return (
    isRecord(value) &&
    typeof value.message === "string" &&
    (value.resetUrl === undefined || typeof value.resetUrl === "string")
  );
}

function isBackendUser(value: unknown): value is BackendUser {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.fullName === "string" &&
    typeof value.email === "string" &&
    (value.role === "student" ||
      value.role === "tutor" ||
      value.role === "admin")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function toAuthUser(user: BackendUser): AuthUser {
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    role: toAuthRole(user.role),
  };
}

function toAuthRole(role: BackendRole): AuthRole {
  return role === "admin" ? "administrator" : role;
}

function getApiErrorMessage(value: unknown) {
  if (!isRecord(value) || !isRecord(value.error)) return null;
  return typeof value.error.message === "string"
    ? value.error.message
    : null;
}

function getStorage() {
  if (typeof window === "undefined") {
    throw new AuthServiceError(
      "Authentication is only available in the browser.",
    );
  }

  return window.localStorage;
}
