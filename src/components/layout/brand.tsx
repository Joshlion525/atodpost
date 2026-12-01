import Link from "next/link";
import { HOME_PATH } from "@/lib/auth/session";

export function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href={HOME_PATH} onClick={onNavigate} className="flex items-center gap-2.5 rounded-lg">
      <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
        A
      </span>
      <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">Atod Posts</span>
    </Link>
  );
}
