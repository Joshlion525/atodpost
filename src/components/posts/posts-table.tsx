import Link from "next/link";
import { cn } from "@/lib/cn";
import { isLocalPost, truncate } from "@/lib/posts";
import type { Post } from "@/types/post";
import { PostActions, type PostActionsProps } from "./post-actions";

export interface PostsTableProps extends Omit<PostActionsProps, "post"> {
  posts: Post[];
  /** Briefly highlights a row, e.g. a post that was just created. */
  highlightedId?: number | null;
  caption: string;
}

const BODY_PREVIEW_LENGTH = 70;

function NewBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 align-middle text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
      New
    </span>
  );
}

/**
 * A semantic table on tablet and desktop; stacked cards on phones,
 * where four text columns would be too cramped to read.
 */
export function PostsTable({ posts, onEdit, onDelete, highlightedId, caption }: PostsTableProps) {
  const rowHighlight = (id: number) =>
    id === highlightedId && "bg-indigo-50/80 motion-safe:transition-colors motion-safe:duration-700 dark:bg-indigo-500/10";

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b whitespace-nowrap border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <tr>
              <th scope="col" className="w-16 px-4 py-3">ID</th>
              <th scope="col" className="w-24 px-4 py-3">User ID</th>
              <th scope="col" className="px-4 py-3">Title</th>
              <th scope="col" className="px-4 py-3">Body</th>
              <th scope="col" className="w-32 px-4 py-3 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {posts.map((post) => (
              <tr key={post.id} className={cn("align-top hover:bg-slate-50 dark:hover:bg-slate-800/40", rowHighlight(post.id))}>
                <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">{post.id}</td>
                <td className="px-4 py-3 tabular-nums text-slate-600 dark:text-slate-300">{post.userId}</td>
                <td className="max-w-xs px-4 py-3 font-medium text-slate-900 dark:text-white">
                  <Link href={`/posts/${post.id}`} className="rounded hover:text-indigo-600 hover:underline dark:hover:text-indigo-400">
                    {post.title}
                  </Link>
                  {isLocalPost(post.id) && <NewBadge />}
                </td>
                <td className="max-w-sm px-4 py-3 text-slate-600 dark:text-slate-400" title={post.body}>
                  {truncate(post.body, BODY_PREVIEW_LENGTH)}
                </td>
                <td className="px-4 py-2">
                  <PostActions post={post} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden dark:divide-slate-800" aria-label={caption}>
        {posts.map((post) => (
          <li key={post.id} className={cn("space-y-2 px-4 py-4", rowHighlight(post.id))}>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                <span className="font-mono">#{post.id}</span>
                <span aria-hidden="true"> · </span>
                User {post.userId}
                {isLocalPost(post.id) && <NewBadge />}
              </span>
              <PostActions post={post} onEdit={onEdit} onDelete={onDelete} />
            </div>
            <Link href={`/posts/${post.id}`} className="block rounded font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
              {post.title}
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400">{truncate(post.body, 100)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export function PostsTableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading posts…</span>
      <div aria-hidden="true" className="divide-y divide-slate-100 dark:divide-slate-800">
        <div className="hidden h-11 bg-slate-50 md:block dark:bg-slate-900/60" />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className="hidden h-4 w-8 animate-pulse rounded bg-slate-200 motion-reduce:animate-none md:block dark:bg-slate-800" />
            <div className="hidden h-4 w-8 animate-pulse rounded bg-slate-200 motion-reduce:animate-none md:block dark:bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100 motion-reduce:animate-none md:hidden dark:bg-slate-800/60" />
            </div>
            <div className="hidden h-4 flex-1 animate-pulse rounded bg-slate-100 motion-reduce:animate-none md:block dark:bg-slate-800/60" />
            <div className="h-4 w-20 animate-pulse rounded bg-slate-100 motion-reduce:animate-none dark:bg-slate-800/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
