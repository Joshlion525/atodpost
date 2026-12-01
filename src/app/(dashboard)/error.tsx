"use client";

import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { StatePanel } from "@/components/ui/state-panel";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <StatePanel
        role="alert"
        icon={<AlertIcon />}
        title="Something went wrong"
        description="An unexpected error stopped this page from loading."
        action={<Button variant="secondary" onClick={reset}>Try again</Button>}
      />
    </div>
  );
}
