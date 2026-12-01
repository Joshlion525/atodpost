/**
 * Mocked accounts for the demo login. There is no real user store:
 * credentials are checked against this list on the server (see /api/auth/login).
 * A real app would keep hashed passwords in a database.
 */
export interface MockUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "Admin" | "Editor" | "Viewer";
}

export type SessionUser = Omit<MockUser, "password">;

export const MOCK_USERS: readonly MockUser[] = [
  { id: "usr_admin", name: "Amara Okafor", email: "admin@example.com", password: "admin123", role: "Admin" },
  { id: "usr_editor", name: "Tunde Bello", email: "editor@example.com", password: "editor123", role: "Editor" },
  { id: "usr_viewer", name: "Zainab Musa", email: "viewer@example.com", password: "viewer123", role: "Viewer" },
];
