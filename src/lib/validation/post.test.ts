import { describe, expect, it } from "vitest";
import { postSchema, toPostContent, type PostFormValues } from "./post";

const valid: PostFormValues = { title: "A valid title", body: "A body that is long enough" };

async function errorFor(values: Partial<PostFormValues>): Promise<string | undefined> {
  try {
    await postSchema.validate({ ...valid, ...values });
    return undefined;
  } catch (error) {
    return (error as Error).message;
  }
}

describe("postSchema", () => {
  it("accepts valid values", async () => {
    expect(await errorFor({})).toBeUndefined();
  });

  it.each([
    [{ title: "" }, "Title is required"],
    [{ title: "ab" }, "Title must be at least 3 characters"],
    [{ title: "a".repeat(101) }, "Title must be 100 characters or fewer"],
    [{ body: "" }, "Body is required"],
    [{ body: "too short" }, "Body must be at least 10 characters"],
  ])("rejects %o", async (values, message) => {
    expect(await errorFor(values)).toBe(message);
  });

  it("ignores surrounding whitespace when counting title length", async () => {
    expect(await errorFor({ title: "  ab  " })).toBe("Title must be at least 3 characters");
  });
});

describe("toPostContent", () => {
  it("trims the title and body", () => {
    expect(toPostContent({ title: "  Hi there ", body: " Body text here " })).toEqual({
      title: "Hi there",
      body: "Body text here",
    });
  });
});
