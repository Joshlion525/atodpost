import { describe, expect, it } from "vitest";
import type { Post } from "@/types/post";
import { getLatestPosts, getPostCountsByUser, getPostStats } from "./overview";

const post = (id: number, userId: number, body = "one two three four", extra: Partial<Post> = {}): Post => ({
  id,
  userId,
  title: `Post ${id}`,
  body,
  ...extra,
});

describe("getPostStats", () => {
  it("counts posts, distinct authors, session posts and average length", () => {
    const posts = [post(1, 1, "a b"), post(2, 1, "a b c d"), post(3, 2, "a b c d e f"), post(101, 3, "a b c d e f g h", { authorName: "Amara" })];
    expect(getPostStats(posts)).toEqual({ total: 4, authors: 3, createdThisSession: 1, averageWords: 5 });
  });

  it("handles an empty list", () => {
    expect(getPostStats([])).toEqual({ total: 0, authors: 0, createdThisSession: 0, averageWords: 0 });
  });
});

describe("getLatestPosts", () => {
  it("returns the newest post from each author, newest first, without changing the input", () => {
    const posts = [post(1, 1), post(101, 1, "x", { authorName: "Amara" }), post(2, 1), post(3, 2), post(4, 2), post(5, 3)];
    expect(getLatestPosts(posts, 3).map((p) => p.id)).toEqual([101, 5, 4]);
    expect(getLatestPosts(posts, 10).map((p) => p.id)).toEqual([101, 5, 4, 2]);
    expect(posts.map((p) => p.id)).toEqual([1, 101, 2, 3, 4, 5]);
  });
});

describe("getPostCountsByUser", () => {
  it("counts posts per user, skipping posts written by the signed-in user", () => {
    const counts = getPostCountsByUser([post(1, 1), post(2, 1), post(3, 2), post(101, 1, "x", { authorName: "Amara" })]);
    expect(counts.get(1)).toBe(2);
    expect(counts.get(2)).toBe(1);
  });
});
