import { env } from "../config/env";

const BREVO_REQUEST_TIMEOUT_MS = 10_000;
const MAX_PROVIDER_MESSAGE_LENGTH = 300;
const PASSWORD_RESET_SUBJECT = "Reset your Excessment password";

export interface PasswordResetEmailInput {
  to: string;
  resetUrl: string;
  expiresInMinutes: number;
}

class BrevoEmailError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "BrevoEmailError";
  }
}

export function isBrevoEmailConfigured(): boolean {
  return Boolean(env.brevoApiKey && env.brevoSenderEmail);
}

/**
 * Sends the password-reset transactional email through Brevo.
 *
 * This is the only Brevo integration in the app and is intentionally scoped
 * to password resets.
 */
export async function sendPasswordResetEmail(
  input: PasswordResetEmailInput,
): Promise<void> {
  if (!env.brevoApiKey || !env.brevoSenderEmail) {
    throw new BrevoEmailError("Brevo email is not configured");
  }

  const { htmlContent, textContent } = buildPasswordResetContent(input);
  let response: Response;

  try {
    response = await fetch(`${env.brevoApiBaseUrl}/smtp/email`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "api-key": env.brevoApiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          email: env.brevoSenderEmail,
          name: env.brevoSenderName,
        },
        to: [{ email: input.to }],
        subject: PASSWORD_RESET_SUBJECT,
        htmlContent,
        textContent,
        tags: ["password-reset"],
      }),
      signal: AbortSignal.timeout(BREVO_REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "unknown network error";
    throw new BrevoEmailError(`Unable to reach Brevo: ${reason}`);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new BrevoEmailError(
      `Brevo returned a non-JSON response (status ${response.status}).`,
      response.status,
    );
  }

  if (!response.ok) {
    const providerMessage = getProviderMessage(payload);
    throw new BrevoEmailError(
      `Brevo rejected the transactional email (status ${response.status})${
        providerMessage ? `: ${providerMessage}` : "."
      }`,
      response.status,
    );
  }

  if (
    !isRecord(payload) ||
    typeof payload.messageId !== "string" ||
    payload.messageId.length === 0
  ) {
    throw new BrevoEmailError(
      "Brevo returned an invalid transactional email response.",
      response.status,
    );
  }
}

function buildPasswordResetContent(input: PasswordResetEmailInput) {
  const safeResetUrl = escapeHtml(input.resetUrl);
  const expiryText = `${input.expiresInMinutes} minutes`;

  const textContent = [
    "Reset your Excessment password",
    "",
    "We received a request to reset the password for your Excessment account.",
    "",
    "Open this secure link to choose a new password:",
    input.resetUrl,
    "",
    `This link expires in ${expiryText} and can only be used once.`,
    "",
    "If you did not request a password reset, you can safely ignore this email. Your password will not change.",
  ].join("\n");

  const htmlContent = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Reset your Excessment password</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border-radius:8px;border:1px solid #e2e8f0;">
      <tr>
        <td style="padding:32px;">
          <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0f172a;">Reset your Excessment password</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">We received a request to reset the password for your Excessment account.</p>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#334155;">Click the button below to choose a new password. This link expires in ${expiryText} and can only be used once.</p>
          <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
            <tr>
              <td style="border-radius:6px;background-color:#0f2744;">
                <a href="${safeResetUrl}" style="display:inline-block;padding:12px 24px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;">Reset password</a>
              </td>
            </tr>
          </table>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#64748b;">If the button does not work, paste this link into your browser:</p>
          <p style="margin:0 0 24px;font-size:13px;line-height:1.6;word-break:break-all;">
            <a href="${safeResetUrl}" style="color:#1d4ed8;">${safeResetUrl}</a>
          </p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">If you did not request a password reset, you can safely ignore this email. Your password will not change.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { htmlContent, textContent };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getProviderMessage(payload: unknown): string | null {
  if (!isRecord(payload)) return null;

  const candidate =
    typeof payload.message === "string"
      ? payload.message
      : typeof payload.code === "string"
        ? payload.code
        : null;

  if (!candidate) return null;

  return candidate.slice(0, MAX_PROVIDER_MESSAGE_LENGTH);
}
