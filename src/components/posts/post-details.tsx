"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertIcon,
  ChevronLeftIcon,
  InboxIcon,
  PencilIcon,
  RefreshIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { StatePanel } from "@/components/ui/state-panel";
import { usePost } from "@/hooks/use-posts";
import { authorName, useAuthorNames } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import {
  isLocalPost,
  readingMinutes,
  toParagraphs,
  wordCount,
} from "@/lib/posts";
import { DeletePostDialog, EditPostModal } from "./post-modals";

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex h-9 items-center gap-1.5 pr-3.5 pl-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
    >
      <ChevronLeftIcon width={16} height={16} />
      <span>
        Back<span className="hidden sm:inline"> to posts</span>
      </span>
    </Link>
  );
}

const card =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

export function PostDetailsFromParams({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <PostDetails id={Number(id)} />;
}

export function PostDetails({ id }: { id: number }) {
  const router = useRouter();
  const {
    data: post,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = usePost(id);
  const authors = useAuthorNames();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isValidId = Number.isInteger(id) && id > 0;
  const isNotFound =
    !isValidId || (isAxiosError(error) && error.response?.status === 404);

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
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
              <Link
                href="/"
                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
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
      <div className="mx-auto max-w-6xl space-y-6">
        <BackLink />
        <div className={card}>
          <StatePanel
            role="alert"
            icon={<AlertIcon />}
            title="We couldn't load this post"
            description={getErrorMessage(error)}
            action={
              <Button
                variant="secondary"
                onClick={() => refetch()}
                isLoading={isFetching}
                loadingText="Retrying…"
                leftIcon={<RefreshIcon width={16} height={16} />}
              >
                Try again
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const author = authorName(authors, post);
  const isLocal = isLocalPost(post.id);
  const paragraphs = toParagraphs(post.body);
  const minutes = readingMinutes(post.body);

  return (
    <div className="mx-auto max-w-8xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <BackLink />
        <div className="flex shrink-0 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setEditOpen(true)}
            leftIcon={<PencilIcon width={16} height={16} />}
          >
            Edit
          </Button>
          <Button
            variant="danger-outline"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            leftIcon={<TrashIcon width={16} height={16} />}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <article className={cn(card, "overflow-hidden")}>
          <header className="border-b border-slate-200 bg-linear-to-br from-indigo-50 via-white to-white px-5 py-7 sm:px-8 sm:py-9 lg:px-10 dark:border-slate-800 dark:from-indigo-500/10 dark:via-slate-900 dark:to-slate-900">
            <h1 className="mt-4 text-2xl leading-tight font-semibold tracking-tight text-balance text-slate-900 first-letter:uppercase sm:text-3xl lg:text-4xl dark:text-white">
              {post.title}
            </h1>
          </header>

          <div className="px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
            <div className="max-w-[65ch] space-y-5 text-base leading-8 text-slate-700 first-letter:uppercase sm:text-[17px] dark:text-slate-300">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </article>

        <aside
          aria-labelledby="post-details-heading"
          className={cn(card, "xl:sticky xl:top-24")}
        >
          <h2
            id="post-details-heading"
            className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white"
          >
            About this post
          </h2>
          <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            <DetailRow label="Author">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">{author}</span>
              </span>
            </DetailRow>
            <DetailRow label="Source">
              {isLocal ? "Created by you" : "JSONPlaceholder"}
            </DetailRow>
            <DetailRow label="Reading time">{minutes} min</DetailRow>
            <DetailRow label="Words">{wordCount(post.body)}</DetailRow>
            <DetailRow label="Post ID">#{post.id}</DetailRow>
          </dl>
          {isLocal && (
            <p className="m-4 mt-0 rounded-lg bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              JSONPlaceholder doesn&apos;t save new posts, so this one
              disappears when you refresh the page.
            </p>
          )}
        </aside>
      </div>

      <EditPostModal
        post={editOpen ? post : null}
        onClose={() => setEditOpen(false)}
      />
      <DeletePostDialog
        post={deleteOpen ? post : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => router.push("/")}
      />
    </div>
  );
}

function Chip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 ring-inset dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700",
        className,
      )}
    >
      {children}
    </span>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3">
      <dt className="shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-slate-900 dark:text-white">
        {children}
      </dd>
    </div>
  );
}

export function PostDetailsSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl space-y-6"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading post…</span>
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-32 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={cn(card, "overflow-hidden")}>
          <div className="space-y-4 border-b border-slate-200 px-5 py-7 sm:px-8 sm:py-9 lg:px-10 dark:border-slate-800">
            <Skeleton className="h-6 w-40 rounded-full" />
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-8 w-1/2" />
            <div className="flex items-center gap-3 pt-2">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="space-y-3 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className={cn(card, "space-y-4 p-5")}>
          <Skeleton className="h-4 w-28" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
