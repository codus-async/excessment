import { createMockAuthService } from "./mock-auth-service";

export type {
  AuthRole,
  AuthService,
  AuthSession,
  AuthUser,
} from "./auth-types";
export { getRoleHomePath } from "./auth-types";

export const authService = createMockAuthService();
