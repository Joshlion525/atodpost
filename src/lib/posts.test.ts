import { describe, expect, it } from "vitest";
import type { Post } from "@/types/post";
import { filterPostsByTitle, isLocalPost, nextPostId, paginate, randomUserId, readingMinutes, toParagraphs, truncate, wordCount } from "./posts";

const makePost = (id: number, title = `Post ${id}`): Post => ({ id, userId: 1, title, body: "body" });

describe("truncate", () => {
  it("leaves short text alone", () => {
    expect(truncate("hello world", 20)).toBe("hello world");
  });

  it("cuts at a word boundary and adds an ellipsis", () => {
    expect(truncate("the quick brown fox jumps", 15)).toBe("the quick brown…");
  });

  it("collapses newlines into spaces", () => {
    expect(truncate("line one\nline two", 50)).toBe("line one line two");
  });
});

describe("nextPostId", () => {
  it("uses the server id when it is free", () => {
    expect(nextPostId([makePost(1), makePost(2)], 101)).toBe(101);
  });

  it("picks the next free id when 101 is already taken", () => {
    expect(nextPostId([makePost(101), makePost(1)], 101)).toBe(102);
  });
});

describe("isLocalPost", () => {
  it("treats ids above 100 as created locally", () => {
    expect(isLocalPost(100)).toBe(false);
    expect(isLocalPost(101)).toBe(true);
  });
});

describe("filterPostsByTitle", () => {
  const posts = [makePost(1, "Hello World"), makePost(2, "Another post")];

  it("matches case-insensitively", () => {
    expect(filterPostsByTitle(posts, "WORLD").map((p) => p.id)).toEqual([1]);
  });

  it("returns everything for an empty query", () => {
    expect(filterPostsByTitle(posts, "   ")).toHaveLength(2);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);

  it("returns 10 items per page with the right range", () => {
    const result = paginate(items, 2);
    expect(result.items).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(result).toMatchObject({ currentPage: 2, totalPages: 3, start: 11, end: 20 });
  });

  it("clamps a page that is out of range", () => {
    expect(paginate(items, 99).currentPage).toBe(3);
    expect(paginate(items, -1).currentPage).toBe(1);
  });

  it("handles an empty list", () => {
    expect(paginate([], 1)).toMatchObject({ items: [], totalPages: 1, start: 0, end: 0 });
  });
});

describe("randomUserId", () => {
  it("always picks a JSONPlaceholder user from 1 to 10", () => {
    expect(randomUserId(() => 0)).toBe(1);
    expect(randomUserId(() => 0.5)).toBe(6);
    expect(randomUserId(() => 0.999999)).toBe(10);
  });
});

describe("toParagraphs", () => {
  it("joins hard-wrapped lines and splits on blank lines", () => {
    expect(toParagraphs("one\ntwo\n\n  three  \nfour\n\n\n")).toEqual(["one two", "three four"]);
  });
});

describe("reading stats", () => {
  it("counts words and rounds reading time to at least a minute", () => {
    expect(wordCount("  quick  brown\nfox ")).toBe(3);
    expect(readingMinutes("short")).toBe(1);
    expect(readingMinutes(Array(450).fill("word").join(" "))).toBe(2);
  });
});
