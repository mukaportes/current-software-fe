/**
 * Stand-in for real sign-in. The signed-in customer's account id lives in a
 * cookie that the dev-only "view as" bar sets (see src/app/api/dev/session).
 * In production this would be a verified session, never a raw id.
 */
export const SESSION_COOKIE = "portal_session";

export interface Session {
  accountId: string;
}

export function readSession(headers: Headers): Session | null {
  const cookie = headers.get("cookie") ?? "";
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE && rest.length) {
      const accountId = decodeURIComponent(rest.join("="));
      return accountId ? { accountId } : null;
    }
  }
  return null;
}
