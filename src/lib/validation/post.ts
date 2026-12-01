import * as Yup from "yup";
import type { PostContent } from "@/types/post";

export const TITLE_MIN = 3;
export const TITLE_MAX = 100;
export const BODY_MIN = 10;

export type PostFormValues = PostContent;

export const emptyPostValues: PostFormValues = { title: "", body: "" };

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
});

export function toPostContent(values: PostFormValues): PostContent {
  return { title: values.title.trim(), body: values.body.trim() };
}

export function toFormValues(post: PostContent): PostFormValues {
  return { title: post.title, body: post.body };
}
