export type AuthRole = "student" | "tutor" | "administrator";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

export type PasswordResetRequestResult = {
  resetUrl?: string;
};

export type AuthService = {
  signIn: (input: {
    email: string;
    password: string;
  }) => Promise<AuthSession>;
  getSession: () => Promise<AuthSession | null>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<PasswordResetRequestResult>;
  resetPassword: (input: { token: string; password: string }) => Promise<void>;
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
