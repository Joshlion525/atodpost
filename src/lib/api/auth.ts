import axios from "axios";
import type { SessionUser } from "@/lib/auth/mock-users";
import type { LoginValues } from "@/lib/validation/auth";

/** Talks to this app's own mock auth routes (not JSONPlaceholder). */
const authClient = axios.create({ baseURL: "/api/auth", timeout: 10_000 });

export async function login(values: LoginValues): Promise<SessionUser> {
  const { data } = await authClient.post<{ user: SessionUser }>("/login", values);
  return data.user;
}

export async function logout(): Promise<void> {
  await authClient.post("/logout");
}

export async function getSession(): Promise<SessionUser> {
  const { data } = await authClient.get<{ user: SessionUser }>("/session");
  return data.user;
}
