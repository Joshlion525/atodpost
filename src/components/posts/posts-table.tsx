import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";
import { authorName } from "@/hooks/use-users";
import { cn } from "@/lib/cn";
import { isLocalPost, truncate } from "@/lib/posts";
import type { Post } from "@/types/post";

export interface PostsTableProps {
  posts: Post[];
  /** Briefly highlights a row, e.g. a post that was just created. */
  highlightedId?: number | null;
  caption: string;
  /** Serial number of the first row, so numbering continues across pages. */
  firstSerial?: number;
  /** Author names by user id; see `authorName` for the fallbacks. */
  authors?: ReadonlyMap<number, string>;
}

const BODY_PREVIEW_LENGTH = 70;

/**
 * The title is the row's only link. Its ::after box is stretched over the whole row
 * (the row is `relative`), so clicking anywhere opens the post, while keyboard and
 * screen-reader users still get one ordinary, well-named link per post.
 */
const rowLink =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-indigo-500";

const rowBase = "group relative cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40";

function NewBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 align-middle text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
      New
    </span>
  );
}

/** Decorative cue that the row opens the post. The link itself is the title. */
function RowArrow() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition group-hover:translate-x-0.5 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:text-slate-500 dark:group-hover:bg-indigo-500/15 dark:group-hover:text-indigo-300"
    >
      <ChevronRightIcon width={18} height={18} />
    </span>
  );
}

/**
 * A semantic table on tablet and desktop; stacked cards on phones,
 * where several text columns would be too cramped to read.
 */
export function PostsTable({ posts, highlightedId, caption, firstSerial = 1, authors = new Map() }: PostsTableProps) {
  const rowHighlight = (id: number) =>
    id === highlightedId && "bg-indigo-50/80 motion-safe:transition-colors motion-safe:duration-700 dark:bg-indigo-500/10";

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}. Select a post title to open it.</caption>
          <thead className="border-b whitespace-nowrap border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <tr>
              <th scope="col" className="w-16 px-4 py-3">S/N</th>
              <th scope="col" className="px-4 py-3">Title</th>
              <th scope="col" className="px-4 py-3">Author</th>
              {/* The body preview needs room, so it only shows on wider screens. */}
              <th scope="col" className="hidden px-4 py-3 lg:table-cell">Body</th>
              <th scope="col" className="w-px px-4 py-3">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {posts.map((post, index) => (
              <tr key={post.id} className={cn("align-top", rowBase, rowHighlight(post.id))}>
                <td className="px-4 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">{firstSerial + index}</td>
                <td className="max-w-xs px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                  <Link href={`/posts/${post.id}`} className={cn(rowLink, "group-hover:text-indigo-600 dark:group-hover:text-indigo-400")}>
                    {post.title}
                  </Link>
                  {isLocalPost(post.id) && <NewBadge />}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">{authorName(authors, post)}</td>
                <td className="hidden max-w-sm px-4 py-3.5 text-slate-600 lg:table-cell dark:text-slate-400">
                  {truncate(post.body, BODY_PREVIEW_LENGTH)}
                </td>
                <td className="px-4 py-2.5 text-right">
                  <RowArrow />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden dark:divide-slate-800" aria-label={caption}>
        {posts.map((post, index) => (
          <li key={post.id} className={cn("flex items-center gap-3 px-4 py-4", rowBase, rowHighlight(post.id))}>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                S/N {firstSerial + index}
                <span aria-hidden="true"> · </span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{authorName(authors, post)}</span>
                {isLocalPost(post.id) && <NewBadge />}
              </p>
              <Link
                href={`/posts/${post.id}`}
                className={cn(rowLink, "block font-medium text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400")}
              >
                {post.title}
              </Link>
              <p className="text-sm text-slate-600 dark:text-slate-400">{truncate(post.body, 100)}</p>
            </div>
            <RowArrow />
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
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100 motion-reduce:animate-none md:hidden dark:bg-slate-800/60" />
            </div>
            <div className="hidden h-4 w-28 animate-pulse rounded bg-slate-100 motion-reduce:animate-none md:block dark:bg-slate-800/60" />
            <div className="hidden h-4 flex-1 animate-pulse rounded bg-slate-100 motion-reduce:animate-none lg:block dark:bg-slate-800/60" />
            <div className="size-8 animate-pulse rounded-full bg-slate-100 motion-reduce:animate-none dark:bg-slate-800/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
