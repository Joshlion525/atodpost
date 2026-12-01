import { isLocalPost, wordCount } from "@/lib/posts";
import type { Post } from "@/types/post";

export interface PostStats {
  total: number;
  authors: number;
  createdThisSession: number;
  averageWords: number;
}

export function getPostStats(posts: readonly Post[]): PostStats {
  const totalWords = posts.reduce((sum, post) => sum + wordCount(post.body), 0);
  return {
    total: posts.length,
    authors: new Set(posts.map((post) => post.userId)).size,
    createdThisSession: posts.filter((post) => isLocalPost(post.id)).length,
    averageWords: posts.length ? Math.round(totalWords / posts.length) : 0,
  };
}

export function getLatestPosts(posts: readonly Post[], count: number): Post[] {
  const seen = new Set<string>();
  const latest: Post[] = [];
  for (const post of [...posts].sort((a, b) => b.id - a.id)) {
    const author = post.authorName ?? `user:${post.userId}`;
    if (seen.has(author)) continue;
    seen.add(author);
    latest.push(post);
    if (latest.length === count) break;
  }
  return latest;
}

export function getPostCountsByUser(posts: readonly Post[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const post of posts) {
    if (post.authorName) continue;
    counts.set(post.userId, (counts.get(post.userId) ?? 0) + 1);
  }
  return counts;
}
