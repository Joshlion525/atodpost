"use client";

import { LogoutIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogout, useSession } from "@/hooks/use-auth";
import { useToast } from "@/providers/toast-provider";
import { getErrorMessage } from "@/lib/api/errors";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function UserMenu() {
  const { data: user, isPending } = useSession();
  const logout = useLogout();
  const toast = useToast();

  return (
    <div className="flex items-center gap-2">
      {isPending ? (
        <Skeleton className="size-8 rounded-full" />
      ) : user ? (
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
          >
            {initials(user.name)}
          </span>
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-medium text-slate-900 dark:text-white">{user.name}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">{user.role}</span>
          </span>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() =>
          logout.mutate(undefined, {
            onError: (error) => toast.error("Couldn't sign out", getErrorMessage(error)),
          })
        }
        disabled={logout.isPending}
        aria-label="Sign out"
        title="Sign out"
        className="inline-flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <LogoutIcon />
      </button>
    </div>
  );
}
