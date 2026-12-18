export const ACCESS_TOKEN_STORAGE_KEY = "excessment.auth.access-token.v1";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
}
