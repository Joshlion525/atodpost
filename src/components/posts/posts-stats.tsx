import { Skeleton } from "@/components/ui/skeleton";
import { isLocalPost } from "@/lib/posts";
import type { Post } from "@/types/post";

export function PostsStats({ posts }: { posts: Post[] | undefined }) {
  const stats = [
    { label: "Total posts", value: posts?.length },
    { label: "Authors", value: posts ? new Set(posts.map((p) => p.userId)).size : undefined },
    { label: "Created this session", value: posts?.filter((p) => isLocalPost(p.id)).length },
  ];

  return (
    <dl className="grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map(({ label, value }) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">{label}</dt>
          <dd className="mt-1 text-xl font-semibold text-slate-900 tabular-nums sm:text-2xl dark:text-white">
            {value === undefined ? <Skeleton className="mt-1 h-7 w-12" /> : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
