const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export const AUTH_API_URL = (
  configuredApiUrl || "http://localhost:4000/api"
).replace(/\/+$/, "");
