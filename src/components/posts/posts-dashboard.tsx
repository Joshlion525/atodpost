"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertIcon, InboxIcon, PlusIcon, RefreshIcon, SearchIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/pagination";
import { StatePanel } from "@/components/ui/state-panel";
import { usePosts } from "@/hooks/use-posts";
import { getErrorMessage } from "@/lib/api/errors";
import { filterPostsByTitle, paginate } from "@/lib/posts";
import type { Post } from "@/types/post";
import { CreatePostModal, DeletePostDialog, EditPostModal } from "./post-modals";
import { PostsStats } from "./posts-stats";
import { PostsTable, PostsTableSkeleton } from "./posts-table";

const HIGHLIGHT_MS = 4000;

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function PostsDashboard() {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(() => parsePage(searchParams.get("page")));
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const tableTopRef = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const { data: posts, isPending, isError, error, refetch, isFetching } = usePosts();

  const filtered = useMemo(() => filterPostsByTitle(posts ?? [], search), [posts, search]);
  const { items, currentPage, totalPages, start, end } = paginate(filtered, page);

  // Mirror page and search in the URL so a refresh or "back" keeps your place.
  // history.replaceState is picked up by Next's router without a server round trip.
  // Wait for data first: until then every page clamps to 1 and would wipe ?page= from the URL.
  const hasData = posts !== undefined;
  useEffect(() => {
    if (!hasData) return;
    const params = new URLSearchParams();
    if (currentPage > 1) params.set("page", String(currentPage));
    if (search.trim()) params.set("q", search.trim());
    const query = params.toString();
    const nextUrl = query ? `?${query}` : window.location.pathname;
    const currentUrl = window.location.search || window.location.pathname;
    if (nextUrl !== currentUrl) window.history.replaceState(null, "", nextUrl);
  }, [hasData, currentPage, search]);

  useEffect(() => {
    if (highlightedId === null) return;
    const timer = window.setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [highlightedId]);

  function goToPage(next: number) {
    setPage(next);
    const top = tableTopRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCreated(post: Post) {
    // Show the new post: first page, no filter, highlighted.
    setSearch("");
    setPage(1);
    setHighlightedId(post.id);
  }

  const hasSearch = search.trim().length > 0;

  let content: ReactNode;
  if (isPending) {
    content = <PostsTableSkeleton />;
  } else if (isError) {
    content = (
      <StatePanel
        role="alert"
        icon={<AlertIcon />}
        title="We couldn't load the posts"
        description={getErrorMessage(error)}
        action={
          <Button variant="secondary" onClick={() => refetch()} isLoading={isFetching} loadingText="Retrying…" leftIcon={<RefreshIcon width={16} height={16} />}>
            Try again
          </Button>
        }
      />
    );
  } else if (filtered.length === 0) {
    content = hasSearch ? (
      <StatePanel
        icon={<SearchIcon />}
        title="No matching posts"
        description={`No post titles contain “${search.trim()}”. Try a different search.`}
        action={
          <Button variant="secondary" onClick={() => setSearch("")}>
            Clear search
          </Button>
        }
      />
    ) : (
      <StatePanel
        icon={<InboxIcon />}
        title="No posts yet"
        description="When posts are added they'll show up here."
        action={
          <Button onClick={() => setCreateOpen(true)} leftIcon={<PlusIcon width={16} height={16} />}>
            Create post
          </Button>
        }
      />
    );
  } else {
    content = (
      <PostsTable
        posts={items}
        caption={`Posts, page ${currentPage} of ${totalPages}`}
        highlightedId={highlightedId}
        onEdit={setEditing}
        onDelete={setDeleting}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Posts</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Browse, search and manage posts from JSONPlaceholder.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} leftIcon={<PlusIcon width={18} height={18} />} className="w-full sm:w-auto">
          Create post
        </Button>
      </div>

      <PostsStats posts={posts} />

      <section
        ref={tableTopRef}
        aria-labelledby={`${searchId}-heading`}
        className="scroll-mt-20 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 id={`${searchId}-heading`} className="sr-only">
          Posts table
        </h2>
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor={searchId} className="sr-only">
              Search posts by title
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" width={18} height={18} />
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by title…"
              disabled={isPending || isError}
              className="block h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          {posts && (
            <p className="text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              {hasSearch ? `${filtered.length} of ${posts.length} posts match` : `${posts.length} posts`}
            </p>
          )}
        </div>

        {content}

        {!isPending && !isError && filtered.length > 0 && (
          <div className="flex flex-col items-center gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:justify-between dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Showing <span className="font-medium text-slate-900 dark:text-white">{start}</span>–
              <span className="font-medium text-slate-900 dark:text-white">{end}</span> of{" "}
              <span className="font-medium text-slate-900 dark:text-white">{filtered.length}</span>
            </p>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} />
          </div>
        )}
      </section>

      <CreatePostModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={handleCreated} />
      <EditPostModal post={editing} onClose={() => setEditing(null)} />
      <DeletePostDialog post={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

export function PostsDashboardFallback() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Posts</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Browse, search and manage posts from JSONPlaceholder.</p>
      </div>
      <PostsStats posts={undefined} />
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <PostsTableSkeleton />
      </div>
    </div>
  );
}
