import type { AuthRole, AuthService, AuthSession, AuthUser } from "./auth-types";

const SESSION_STORAGE_KEY = "excessment.mock-auth.session.v1";
const PASSWORD_STORAGE_KEY = "excessment.mock-auth.passwords.v1";
const RESET_TOKEN_STORAGE_KEY = "excessment.mock-auth.reset-tokens.v1";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const RESET_TOKEN_DURATION_MS = 30 * 60 * 1000;
const MOCK_DELAY_MS = 300;

export const MOCK_AUTH_DEMO_PASSWORD = "DemoPass123!";

export const MOCK_AUTH_DEMO_ACCOUNTS = [
  {
    id: "student-tunde",
    name: "Tunde Adeyemi",
    email: "adeyemi@cyphersment.edu",
    institutionalId: "STU-2026-042",
    aliases: ["tunde.adeyemi@cyphersment.edu"],
    role: "student",
  },
  {
    id: "tutor-chidinma",
    name: "Mrs. Chidinma Okafor",
    email: "okafor@cyphersment.edu",
    institutionalId: "TUT-014",
    aliases: ["c.okafor@cyphersment.edu"],
    role: "tutor",
  },
  {
    id: "administrator-ibrahim",
    name: "Mr. Ibrahim Danjuma",
    email: "danjuma@cyphersment.edu",
    institutionalId: "ADMIN-001",
    aliases: ["i.danjuma@cyphersment.edu"],
    role: "administrator",
  },
] satisfies Array<AuthUser & { aliases: string[] }>;

type ResetToken = {
  email: string;
  expiresAt: number;
};

export class AuthServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthServiceError";
  }
}

export function createMockAuthService(): AuthService {
  return {
    async signIn({ identifier, password }) {
      await delay();

      const account = findAccount(identifier);
      if (!account || !password || getPassword(account) !== password) {
        throw new AuthServiceError(
          "Invalid Institutional ID or password. Please verify your credentials or contact the Examination Office.",
        );
      }

      const session: AuthSession = {
        sessionId: crypto.randomUUID(),
        user: toAuthUser(account),
        expiresAt: Date.now() + SESSION_DURATION_MS,
      };
      getStorage().setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      return session;
    },

    async getSession() {
      const storage = getStorage();
      const rawSession = storage.getItem(SESSION_STORAGE_KEY);
      if (!rawSession) return null;

      let session: unknown;
      try {
        session = JSON.parse(rawSession);
      } catch {
        throw new AuthServiceError("The saved demo session is unreadable.");
      }

      if (!isAuthSession(session)) {
        throw new AuthServiceError("The saved demo session is invalid.");
      }

      if (session.expiresAt <= Date.now()) {
        storage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }

      return session;
    },

    async signOut() {
      getStorage().removeItem(SESSION_STORAGE_KEY);
    },

    async requestPasswordReset(identifier) {
      await delay();

      const account = findAccount(identifier);
      if (!account) return {};

      const token = crypto.randomUUID();
      const tokens = readRecord<ResetToken>(RESET_TOKEN_STORAGE_KEY);
      tokens[token] = {
        email: account.email,
        expiresAt: Date.now() + RESET_TOKEN_DURATION_MS,
      };
      getStorage().setItem(RESET_TOKEN_STORAGE_KEY, JSON.stringify(tokens));

      return {
        resetUrl: `/auth/reset-password?token=${encodeURIComponent(token)}`,
      };
    },

    async resetPassword(token, password) {
      await delay();
      if (!token || !password) {
        throw new AuthServiceError("The reset link or new password is invalid.");
      }

      const storage = getStorage();
      const tokens = readRecord<ResetToken>(RESET_TOKEN_STORAGE_KEY);
      const resetToken = tokens[token];
      if (!resetToken || resetToken.expiresAt <= Date.now()) {
        if (resetToken) {
          delete tokens[token];
          storage.setItem(RESET_TOKEN_STORAGE_KEY, JSON.stringify(tokens));
        }
        throw new AuthServiceError(
          "This reset link is invalid or has expired. Request a new link and try again.",
        );
      }

      const account = MOCK_AUTH_DEMO_ACCOUNTS.find(
        (candidate) => candidate.email === resetToken.email,
      );
      if (!account) {
        throw new AuthServiceError(
          "The account for this reset link could not be found.",
        );
      }

      const passwords = readRecord<string>(PASSWORD_STORAGE_KEY);
      passwords[account.institutionalId.toLowerCase()] = password;
      storage.setItem(PASSWORD_STORAGE_KEY, JSON.stringify(passwords));
      delete tokens[token];
      storage.setItem(RESET_TOKEN_STORAGE_KEY, JSON.stringify(tokens));
      storage.removeItem(SESSION_STORAGE_KEY);
    },
  };
}

function findAccount(identifier: string) {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  return MOCK_AUTH_DEMO_ACCOUNTS.find(
    (account) =>
      account.institutionalId.toLowerCase() === normalizedIdentifier ||
      [account.email, ...account.aliases].some(
        (email) => email.toLowerCase() === normalizedIdentifier,
      ),
  );
}

function toAuthUser(
  account: (typeof MOCK_AUTH_DEMO_ACCOUNTS)[number],
): AuthUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    institutionalId: account.institutionalId,
    role: account.role,
  };
}

function getPassword(account: (typeof MOCK_AUTH_DEMO_ACCOUNTS)[number]) {
  const passwords = readRecord<string>(PASSWORD_STORAGE_KEY);
  return passwords[account.institutionalId.toLowerCase()] ??
    MOCK_AUTH_DEMO_PASSWORD;
}

function readRecord<T>(key: string): Record<string, T> {
  const rawValue = getStorage().getItem(key);
  if (!rawValue) return {};

  let value: unknown;
  try {
    value = JSON.parse(rawValue);
  } catch {
    throw new AuthServiceError("Saved demo authentication data is unreadable.");
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AuthServiceError("Saved demo authentication data is invalid.");
  }

  return value as Record<string, T>;
}

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object") return false;

  const session = value as Partial<AuthSession>;
  const user = session.user as Partial<AuthUser> | undefined;
  return (
    typeof session.sessionId === "string" &&
    typeof session.expiresAt === "number" &&
    Boolean(user) &&
    typeof user?.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.institutionalId === "string" &&
    isAuthRole(user.role)
  );
}

function isAuthRole(value: unknown): value is AuthRole {
  return (
    value === "student" || value === "tutor" || value === "administrator"
  );
}

function getStorage() {
  if (typeof window === "undefined") {
    throw new AuthServiceError("Mock authentication is available in the browser.");
  }

  return window.localStorage;
}

function delay() {
  return new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
}
