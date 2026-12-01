"use client";

import { LogoutIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/spinner";
import { useLogout } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api/errors";
import { useToast } from "@/providers/toast-provider";

/** "Sign out" item for the bottom of the side navigation. Styled like the nav links above it. */
export function SignOutButton() {
  const logout = useLogout();
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={() =>
        logout.mutate(undefined, {
          onError: (error) => toast.error("Couldn't sign out", getErrorMessage(error)),
        })
      }
      disabled={logout.isPending}
      aria-busy={logout.isPending || undefined}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
    >
      {logout.isPending ? <Spinner className="size-5" /> : <LogoutIcon />}
      {logout.isPending ? "Signing out…" : "Sign out"}
    </button>
  );
}
