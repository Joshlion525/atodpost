export const SESSION_COOKIE = "atod_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const NAME_MAX_LENGTH = 60;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

function toSessionUser(name: unknown, email: unknown): SessionUser | undefined {
  if (typeof name !== "string" || typeof email !== "string") return undefined;
  const cleanName = normalizeName(name);
  const cleanEmail = normalizeEmail(email);
  if (!cleanName || cleanName.length > NAME_MAX_LENGTH || !EMAIL_PATTERN.test(cleanEmail)) return undefined;
  return { id: cleanEmail, name: cleanName, email: cleanEmail };
}

function encode(data: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decode(value: string): unknown {
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
  } catch {
    return undefined;
  }
}

export function createSession(name: string, email: string): { user: SessionUser; value: string } | undefined {
  const user = toSessionUser(name, email);
  return user && { user, value: encode({ name: user.name, email: user.email }) };
}

export function getUserFromSession(value: string | undefined): SessionUser | undefined {
  if (!value) return undefined;
  const data = decode(value);
  if (typeof data !== "object" || data === null) return undefined;
  const { name, email } = data as Record<string, unknown>;
  return toSessionUser(name, email);
}

export const HOME_PATH = "/overview";

export function safeRedirectPath(path: string | null | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/login")) return HOME_PATH;
  return path;
}
