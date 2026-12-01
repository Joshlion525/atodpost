import { MOCK_USERS, type MockUser, type SessionUser } from "./mock-users";

export const SESSION_COOKIE = "atod_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

/** Strips the password before a user leaves the server. */
export function toSessionUser(user: MockUser): SessionUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function findUserByCredentials(email: string, password: string): MockUser | undefined {
  const normalized = email.trim().toLowerCase();
  return MOCK_USERS.find((user) => user.email === normalized && user.password === password);
}

/** The cookie only holds the user id. It is mocked, so it isn't signed (see README). */
export function getUserFromSession(value: string | undefined): SessionUser | undefined {
  if (!value) return undefined;
  const user = MOCK_USERS.find((candidate) => candidate.id === value);
  return user ? toSessionUser(user) : undefined;
}

/** Only allow same-site relative paths, so `?from=` can't redirect to another site. */
export function safeRedirectPath(path: string | null | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/login")) return "/";
  return path;
}
