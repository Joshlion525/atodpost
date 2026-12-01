import type { Post } from "@/types/post";

/** JSONPlaceholder ships posts 1–100. Anything above was created in this browser session. */
export const SEEDED_POST_COUNT = 100;
export const POSTS_PER_PAGE = 10;

export function isLocalPost(id: number): boolean {
  return id > SEEDED_POST_COUNT;
}

/** JSONPlaceholder has users 1–10. */
export const USER_ID_MIN = 1;
export const USER_ID_MAX = 10;

/** New posts are assigned to a random JSONPlaceholder user; the form doesn't ask. */
export function randomUserId(random: () => number = Math.random): number {
  return USER_ID_MIN + Math.floor(random() * (USER_ID_MAX - USER_ID_MIN + 1));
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

/**
 * Splits a body into paragraphs for reading. Blank lines separate paragraphs; single line
 * breaks are treated as soft wraps (JSONPlaceholder hard-wraps its text every few words).
 */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Whole minutes at ~200 words per minute, never less than one. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / 200));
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
