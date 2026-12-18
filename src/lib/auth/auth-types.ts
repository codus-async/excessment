export type AuthRole = "student" | "tutor" | "administrator";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  institutionalId: string;
  role: AuthRole;
};

export type AuthSession = {
  sessionId: string;
  user: AuthUser;
  expiresAt: number;
};

export type AuthService = {
  signIn: (input: {
    identifier: string;
    password: string;
  }) => Promise<AuthSession>;
  getSession: () => Promise<AuthSession | null>;
  signOut: () => Promise<void>;
  requestPasswordReset: (
    identifier: string,
  ) => Promise<{ resetUrl?: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
};

export function getRoleHomePath(role: AuthRole) {
  switch (role) {
    case "student":
      return "/student/assessment-lobby";
    case "tutor":
      return "/tutor/overview";
    case "administrator":
      return "/admin/overview";
  }
}
