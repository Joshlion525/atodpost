import * as Yup from "yup";
import type { PostInput } from "@/types/post";

export const TITLE_MIN = 3;
export const TITLE_MAX = 100;
export const BODY_MIN = 10;
export const USER_ID_MIN = 1;
export const USER_ID_MAX = 10;

/** Form state. `userId` is a string because it comes from a <select>. */
export interface PostFormValues {
  title: string;
  body: string;
  userId: string;
}

export const emptyPostValues: PostFormValues = { title: "", body: "", userId: "" };

export const postSchema = Yup.object({
  title: Yup.string()
    .trim()
    .required("Title is required")
    .min(TITLE_MIN, `Title must be at least ${TITLE_MIN} characters`)
    .max(TITLE_MAX, `Title must be ${TITLE_MAX} characters or fewer`),
  body: Yup.string()
    .trim()
    .required("Body is required")
    .min(BODY_MIN, `Body must be at least ${BODY_MIN} characters`),
  userId: Yup.number()
    // An empty select should say "required", not "must be a number".
    .transform((value: number, original: unknown) => (original === "" ? undefined : value))
    .typeError("User ID must be a number")
    .required("User ID is required")
    .integer("User ID must be a whole number")
    .min(USER_ID_MIN, `User ID must be between ${USER_ID_MIN} and ${USER_ID_MAX}`)
    .max(USER_ID_MAX, `User ID must be between ${USER_ID_MIN} and ${USER_ID_MAX}`),
});

export function toPostInput(values: PostFormValues): PostInput {
  return { title: values.title.trim(), body: values.body.trim(), userId: Number(values.userId) };
}

export function toFormValues(post: PostInput): PostFormValues {
  return { title: post.title, body: post.body, userId: String(post.userId) };
}
