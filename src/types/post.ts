export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  authorName?: string;
}

export type PostInput = Pick<Post, "userId" | "title" | "body">;

export type PostContent = Pick<Post, "title" | "body">;
