import type { Post } from "@/types/post";

/** JSONPlaceholder ships posts 1–100. Anything above was created in this browser session. */
export const SEEDED_POST_COUNT = 100;
export const POSTS_PER_PAGE = 10;

export function isLocalPost(id: number): boolean {
  return id > SEEDED_POST_COUNT;
}

/**
 * JSONPlaceholder always answers a create with id 101, so two new posts would clash.
 * Pick the next id that is free in the cache instead.
 */
export function nextPostId(posts: readonly Post[], serverId: number): number {
  const highest = posts.reduce((max, post) => Math.max(max, post.id), 0);
  return Math.max(serverId, highest + 1);
}

/** Shortens text to a word boundary and adds an ellipsis. */
export function truncate(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function filterPostsByTitle(posts: readonly Post[], query: string): Post[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...posts];
  return posts.filter((post) => post.title.toLowerCase().includes(needle));
}

export function paginate<T>(items: readonly T[], page: number, perPage = POSTS_PER_PAGE) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    currentPage,
    totalPages,
    start: items.length === 0 ? 0 : start + 1,
    end: Math.min(start + perPage, items.length),
  };
}
