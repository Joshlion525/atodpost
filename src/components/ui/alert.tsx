import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, CheckIcon } from "./icons";

interface AlertProps {
  tone: "error" | "success";
  title?: string;
  children: ReactNode;
  className?: string;
}

/** Inline message. Errors use role="alert" so screen readers announce them straight away. */
export function Alert({ tone, title, children, className }: AlertProps) {
  const isError = tone === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg border p-3 text-sm",
        isError
          ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
          : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200",
        className,
      )}
    >
      {isError ? <AlertIcon className="mt-px shrink-0" /> : <CheckIcon className="mt-px shrink-0" />}
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
