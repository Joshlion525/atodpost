"use client";

import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-auth";

export function UserMenu() {
  const { data: user, isPending } = useSession();

  if (isPending) return <Skeleton className="size-8 rounded-full" />;
  if (!user) return null;

  return (
    <div className="flex items-center gap-2.5">
      <Avatar name={user.name} />
      <span className="hidden text-left leading-tight md:block">
        <span className="block text-sm font-medium text-slate-900 dark:text-white">{user.name}</span>
        <span className="block text-xs text-slate-500 dark:text-slate-400">{user.email}</span>
      </span>
    </div>
  );
}
