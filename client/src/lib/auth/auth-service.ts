import { AuthServiceError, createApiAuthService } from "./api-auth-service";

export type {
  AuthRole,
  AuthService,
  AuthSession,
  AuthUser,
  PasswordResetRequestResult,
} from "./auth-types";
export { AuthServiceError };
export { getRoleHomePath } from "./auth-types";

export const authService = createApiAuthService();
