"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertIcon, ChevronLeftIcon, InboxIcon, PencilIcon, RefreshIcon, TrashIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { StatePanel } from "@/components/ui/state-panel";
import { usePost } from "@/hooks/use-posts";
import { getErrorMessage } from "@/lib/api/errors";
import { isLocalPost } from "@/lib/posts";
import { DeletePostDialog, EditPostModal } from "./post-modals";

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 rounded text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
    >
      <ChevronLeftIcon width={16} height={16} />
      Back to posts
    </Link>
  );
}

const card = "rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

/** Unwraps the route params promise handed down from the server page. */
export function PostDetailsFromParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PostDetails id={Number(id)} />;
}

export function PostDetails({ id }: { id: number }) {
  const router = useRouter();
  const { data: post, isPending, isError, error, refetch, isFetching } = usePost(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const isValidId = Number.isInteger(id) && id > 0;
  const isNotFound = !isValidId || (isAxiosError(error) && error.response?.status === 404);

  if (isNotFound) {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className={card}>
          <StatePanel
            icon={<InboxIcon />}
            title="Post not found"
            description={
              isValidId && isLocalPost(id)
                ? "Posts you create only live in this browser tab, so they're gone after a refresh."
                : "This post doesn't exist or was removed."
            }
            action={
              <Link href="/" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                Go to all posts
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (isPending) return <PostDetailsSkeleton />;

  if (isError) {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className={card}>
          <StatePanel
            role="alert"
            icon={<AlertIcon />}
            title="We couldn't load this post"
            description={getErrorMessage(error)}
            action={
              <Button variant="secondary" onClick={() => refetch()} isLoading={isFetching} loadingText="Retrying…" leftIcon={<RefreshIcon width={16} height={16} />}>
                Try again
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackLink />
      <article className={card}>
        <header className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6 dark:border-slate-800">
          <div className="min-w-0 space-y-2">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">Post #{post.id}</p>
            <h1 className="text-xl font-semibold tracking-tight text-pretty text-slate-900 sm:text-2xl dark:text-white">{post.title}</h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)} leftIcon={<PencilIcon width={16} height={16} />}>
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)} leftIcon={<TrashIcon width={16} height={16} />}>
              Delete
            </Button>
          </div>
        </header>
        <div className="p-5 sm:p-6">
          <p className="leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">{post.body}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-t border-slate-200 p-5 text-sm sm:p-6 dark:border-slate-800">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">User ID</dt>
            <dd className="mt-1 font-medium text-slate-900 dark:text-white">{post.userId}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Source</dt>
            <dd className="mt-1 font-medium text-slate-900 dark:text-white">{isLocalPost(post.id) ? "Created in this session" : "JSONPlaceholder"}</dd>
          </div>
        </dl>
      </article>

      <EditPostModal post={editOpen ? post : null} onClose={() => setEditOpen(false)} />
      <DeletePostDialog post={deleteOpen ? post : null} onClose={() => setDeleteOpen(false)} onDeleted={() => router.push("/")} />
    </div>
  );
}

export function PostDetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">Loading post…</span>
      <Skeleton className="h-5 w-28" />
      <div className={`${card} space-y-4 p-6`}>
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-7 w-3/4" />
        <div className="space-y-2 pt-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}
