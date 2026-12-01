"use client";

import { useRef, useState, type ReactNode } from "react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Brand } from "./brand";
import { NavLinks } from "./nav-links";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => setMenuOpen(false);

  useFocusTrap(drawerRef, menuOpen, closeMenu);

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only z-70 rounded-lg bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 items-center px-5">
          <Brand />
        </div>
        <nav aria-label="Main" className="flex-1 px-3 py-4">
          <NavLinks />
        </nav>
        <div className="border-t border-slate-200 px-3 py-4 dark:border-slate-800">
          <SignOutButton />
        </div>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-slate-950/50 motion-safe:animate-[fade-in_150ms_ease-out]" onClick={closeMenu} />
          <div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl motion-safe:animate-[slide-in_200ms_ease-out] dark:bg-slate-900"
          >
            <div className="flex h-16 items-center justify-between px-5">
              <Brand onNavigate={closeMenu} />
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="-mr-2 inline-flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <CloseIcon />
              </button>
            </div>
            <nav aria-label="Main" className="flex-1 px-3 py-4">
              <NavLinks onNavigate={closeMenu} />
            </nav>
            <div className="border-t border-slate-200 px-3 py-4 dark:border-slate-800">
              <SignOutButton />
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/85">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="-ml-2 inline-flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <MenuIcon />
          </button>
          <div className="lg:hidden">
            <Brand />
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <UserMenu />
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-8xl px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
