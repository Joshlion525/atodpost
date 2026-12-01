"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { BookIcon, PostsIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Paths that also mark this item as current. */
  matches?: (pathname: string) => boolean;
  external?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Posts", href: "/", icon: PostsIcon, matches: (p) => p === "/" || p.startsWith("/posts") },
  { label: "API reference", href: "https://jsonplaceholder.typicode.com/guide/", icon: BookIcon, external: true },
];

const itemClasses =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map(({ label, href, icon: Icon, matches, external }) => {
        const isCurrent = !external && (matches ? matches(pathname) : pathname === href);
        const classes = cn(
          itemClasses,
          isCurrent
            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
        );
        return (
          <li key={href}>
            {external ? (
              <a href={href} target="_blank" rel="noreferrer" className={classes}>
                <Icon />
                {label}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <Link href={href} onClick={onNavigate} aria-current={isCurrent ? "page" : undefined} className={classes}>
                <Icon />
                {label}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
