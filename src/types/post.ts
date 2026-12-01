/** A post as returned by JSONPlaceholder. */
export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

/** The payload sent when creating or replacing a post. */
export type PostInput = Omit<Post, "id">;
