import { describe, expect, it } from "vitest";
import { postSchema, toPostInput, type PostFormValues } from "./post";

const valid: PostFormValues = { title: "A valid title", body: "A body that is long enough", userId: "4" };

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
    [{ userId: "" }, "User ID is required"],
    [{ userId: "2.5" }, "User ID must be a whole number"],
    [{ userId: "0" }, "User ID must be between 1 and 10"],
    [{ userId: "11" }, "User ID must be between 1 and 10"],
    [{ userId: "abc" }, "User ID must be a number"],
  ])("rejects %o", async (values, message) => {
    expect(await errorFor(values)).toBe(message);
  });

  it("ignores surrounding whitespace when counting title length", async () => {
    expect(await errorFor({ title: "  ab  " })).toBe("Title must be at least 3 characters");
  });
});

describe("toPostInput", () => {
  it("trims text and converts the user id to a number", () => {
    expect(toPostInput({ title: "  Hi there ", body: " Body text here ", userId: "7" })).toEqual({
      title: "Hi there",
      body: "Body text here",
      userId: 7,
    });
  });
});
