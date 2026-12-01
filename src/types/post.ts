/** A post as returned by JSONPlaceholder. */
export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  /**
   * Set only on posts created in this session: the signed-in user's name.
   * It lives in the cache and is never sent to the API.
   */
  authorName?: string;
}

/** The payload sent when creating or replacing a post. */
export type PostInput = Pick<Post, "userId" | "title" | "body">;

/** What the post form collects. The author is never chosen in the form. */
export type PostContent = Pick<Post, "title" | "body">;
