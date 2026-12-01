import type { ReactNode } from "react";

interface StatePanelProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Use "alert" for errors so assistive tech announces them. */
  role?: "alert" | "status";
}

/** Centered message used for empty and error states. */
export function StatePanel({ icon, title, description, action, role = "status" }: StatePanelProps) {
  return (
    <div role={role} className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-slate-900 dark:text-white">{title}</p>
        {description && <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
