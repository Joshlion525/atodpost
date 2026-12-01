"use client";

import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/lib/api/users";
import type { Post } from "@/types/post";

export const userKeys = {
  all: ["users"] as const,
};

/** Author names keyed by user id. Empty until loaded (or if the request fails), so callers fall back gracefully. */
export function useAuthorNames(): ReadonlyMap<number, string> {
  const { data } = useQuery({
    queryKey: userKeys.all,
    queryFn: getUsers,
    select: (users) => new Map(users.map((user) => [user.id, user.name])),
  });
  return data ?? EMPTY;
}

const EMPTY: ReadonlyMap<number, string> = new Map();

/**
 * Who to show as a post's author: the signed-in user for posts they created this session,
 * otherwise the JSONPlaceholder user's name, or "User 3" if names aren't available.
 */
export function authorName(names: ReadonlyMap<number, string>, post: Pick<Post, "userId" | "authorName">): string {
  return post.authorName ?? names.get(post.userId) ?? `User ${post.userId}`;
}
