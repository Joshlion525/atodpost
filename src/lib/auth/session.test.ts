import { describe, expect, it } from "vitest";
import { createSession, getUserFromSession, HOME_PATH, safeRedirectPath } from "./session";

describe("session cookie", () => {
  it("round-trips the name and email, tidying whitespace and case", () => {
    const session = createSession("  Amara   Okafor ", " Amara@Example.COM ");
    expect(session?.user).toEqual({ id: "amara@example.com", name: "Amara Okafor", email: "amara@example.com" });
    expect(getUserFromSession(session?.value)).toEqual(session?.user);
  });

  it("keeps accented and non-Latin names intact", () => {
    const session = createSession("Zoë Ñúñez 李", "zoe@example.com");
    expect(getUserFromSession(session?.value)?.name).toBe("Zoë Ñúñez 李");
  });

  it("rejects a blank name or an invalid email", () => {
    expect(createSession("   ", "a@example.com")).toBeUndefined();
    expect(createSession("Jane", "not-an-email")).toBeUndefined();
  });

  it("treats missing, garbled or old-format cookies as signed out", () => {
    expect(getUserFromSession(undefined)).toBeUndefined();
    expect(getUserFromSession("%%%not-base64")).toBeUndefined();
    expect(getUserFromSession("jane.doe@example.com")).toBeUndefined();
  });
});

describe("safeRedirectPath", () => {
  it("only allows same-site paths outside /login, otherwise lands on the overview", () => {
    expect(HOME_PATH).toBe("/overview");
    expect(safeRedirectPath("/posts/3?x=1")).toBe("/posts/3?x=1");
    expect(safeRedirectPath("//evil.example")).toBe(HOME_PATH);
    expect(safeRedirectPath("https://evil.example")).toBe(HOME_PATH);
    expect(safeRedirectPath("/login")).toBe(HOME_PATH);
    expect(safeRedirectPath(null)).toBe(HOME_PATH);
  });
});
