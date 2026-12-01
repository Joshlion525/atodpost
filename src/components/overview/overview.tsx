"use client";

import Link from "next/link";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AlertIcon,
  ArrowRightIcon,
  ClockIcon,
  PostsIcon,
  RefreshIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { StatePanel } from "@/components/ui/state-panel";
import { useSession } from "@/hooks/use-auth";
import { usePosts } from "@/hooks/use-posts";
import { authorName, useAuthorNames, useUsers } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import {
  getLatestPosts,
  getPostCountsByUser,
  getPostStats,
} from "@/lib/overview";
import { isLocalPost, readingMinutes, truncate } from "@/lib/posts";
import type { Post } from "@/types/post";

const LATEST_COUNT = 6;
const card =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

export function Overview() {
  const { data: user } = useSession();
  const {
    data: posts,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = usePosts();

  return (
    <div className="space-y-6 lg:space-y-8">
      <Welcome name={user?.name} />

      {isError ? (
        <div className={card}>
          <StatePanel
            role="alert"
            icon={<AlertIcon />}
            title="We couldn't load the overview"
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
      ) : (
        <>
          <Stats posts={isPending ? undefined : posts} />
          <div className="grid items-start gap-6 lg:gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <LatestPosts posts={isPending ? undefined : posts} />
            <Authors posts={isPending ? undefined : posts} />
          </div>
        </>
      )}
    </div>
  );
}

function Welcome({ name }: { name: string | undefined }) {
  const firstName = name?.split(" ")[0];
  return (
    <section className="relative isolate overflow-hidden">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed sm:text-base">
            A quick look at what&apos;s being written, who&apos;s writing it and
            the latest posts to catch up on.
          </p>
        </div>
      </div>
    </section>
  );
}

interface StatItem {
  label: string;
  value: number | undefined;
  suffix?: string;
  hint: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
}

function Stats({ posts }: { posts: Post[] | undefined }) {
  const stats = posts ? getPostStats(posts) : undefined;
  const items: StatItem[] = [
    {
      label: "Total posts",
      value: stats?.total,
      hint: "Across every author",
      icon: PostsIcon,
      tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
    },
    {
      label: "Authors",
      value: stats?.authors,
      hint: "Writing on the platform",
      icon: UsersIcon,
      tone: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    },
    {
      label: "Created by you",
      value: stats?.createdThisSession,
      hint: "This session",
      icon: SparklesIcon,
      tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
  ];

  return (
    <section aria-labelledby="stats-heading">
      <h2 id="stats-heading" className="sr-only">
        Post statistics
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        {items.map(({ label, value, suffix, hint, icon: Icon, tone }) => (
          <div
            key={label}
            className={cn(card, "flex flex-col gap-4 p-4 sm:p-5")}
          >
            <div className="flex items-start justify-between gap-3">
              <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {label}
              </dt>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-xl",
                  tone,
                )}
              >
                <Icon width={18} height={18} />
              </span>
            </div>
            <dd>
              {value === undefined ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
                  {value}
                  {suffix && (
                    <span className="ml-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                      {suffix}
                    </span>
                  )}
                </span>
              )}
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                {hint}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionHeader({
  id,
  title,
  description,
  action,
}: {
  id: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2
          id={id}
          className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

function LatestPosts({ posts }: { posts: Post[] | undefined }) {
  const authors = useAuthorNames();
  const latest = posts ? getLatestPosts(posts, LATEST_COUNT) : undefined;

  return (
    <section aria-labelledby="latest-heading" className="space-y-4">
      <SectionHeader
        id="latest-heading"
        title="Latest posts"
        description="The newest post from each author."
        action={
          <Link
            href="/"
            className="hidden shrink-0 text-sm font-medium text-indigo-600 hover:underline sm:inline dark:text-indigo-400"
          >
            See all
          </Link>
        }
      />
      <ul className="grid gap-4 sm:grid-cols-2">
        {latest
          ? latest.map((post, index) => (
              <li key={post.id} className={cn(index >= 4 && "max-sm:hidden")}>
                <PostCard post={post} author={authorName(authors, post)} />
              </li>
            ))
          : Array.from({ length: LATEST_COUNT }, (_, i) => (
              <li
                key={i}
                aria-hidden="true"
                className={cn(card, "space-y-3 p-5")}
              >
                <div className="flex items-center gap-2">
                  <Skeleton className="size-7 rounded-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-5 w-11/12" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </li>
            ))}
      </ul>
      <Link
        href="/"
        className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-medium text-indigo-600 sm:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-indigo-400"
      >
        See all posts
      </Link>
    </section>
  );
}

function PostCard({ post, author }: { post: Post; author: string }) {
  return (
    <article
      className={cn(
        card,
        "group relative flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md motion-reduce:hover:translate-y-0 dark:hover:border-indigo-500/40",
      )}
    >
      <div className="flex items-center gap-2.5">
        <Avatar name={author} className="size-7 text-[10px]" />
        <span className="min-w-0 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
          {author}
        </span>
        {isLocalPost(post.id) && (
          <span className="ml-auto shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            New
          </span>
        )}
      </div>
      <h3 className="mt-4 line-clamp-2 font-semibold leading-snug text-slate-900 first-letter:uppercase group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
        {post.title}
      </h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 first-letter:uppercase dark:text-slate-400">
        {truncate(post.body, 160)}
      </p>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <ClockIcon width={14} height={14} />
          {readingMinutes(post.body)} min read
        </span>
        <Link
          href={`/posts/${post.id}`}
          className="inline-flex items-center gap-1 font-semibold text-indigo-600 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-indigo-500 dark:text-indigo-400"
        >
          Read more<span className="sr-only">: {post.title}</span>
          <ArrowRightIcon
            width={14}
            height={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

function Authors({ posts }: { posts: Post[] | undefined }) {
  const { data: users, isPending, isError, refetch } = useUsers();
  const counts = posts ? getPostCountsByUser(posts) : undefined;
  const highest = counts ? Math.max(1, ...counts.values()) : 1;
  const sorted =
    users && counts
      ? [...users].sort(
          (a, b) =>
            (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) ||
            a.name.localeCompare(b.name),
        )
      : undefined;

  return (
    <section
      aria-labelledby="authors-heading"
      className={cn(card, "overflow-hidden xl:sticky xl:top-24")}
    >
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <SectionHeader
          id="authors-heading"
          title="Authors"
          description={
            users
              ? `${users.length} people writing posts`
              : "People writing posts"
          }
        />
      </div>

      {isError ? (
        <div className="space-y-3 px-5 py-8 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            We couldn&apos;t load the authors.
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending || !sorted || !counts ? (
        <ul
          aria-hidden="true"
          className="divide-y divide-slate-100 dark:divide-slate-800"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="flex items-center gap-3 px-5 py-3.5">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="-mb-px grid sm:grid-cols-2 xl:grid-cols-1">
          {sorted.map((author) => {
            const count = counts.get(author.id) ?? 0;
            return (
              <li
                key={author.id}
                className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 sm:odd:border-r xl:odd:border-r-0 dark:border-slate-800"
              >
                <Avatar name={author.name} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {author.name}
                    </p>
                    <p className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {count} {count === 1 ? "post" : "posts"}
                    </p>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    @{author.username}
                    {author.company?.name && (
                      <span> · {author.company.name}</span>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
