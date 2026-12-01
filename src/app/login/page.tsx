import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginShowcase } from "@/components/auth/login-showcase";
import { ShieldIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Sign in" };

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded-2xl bg-slate-900 font-bold text-indigo-400 shadow-lg ring-1 shadow-indigo-500/20 ring-slate-900/10 dark:bg-slate-800 dark:ring-white/10 ${className}`}
    >
      A
    </span>
  );
}

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-40 -right-32 size-128 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute -bottom-48 -left-40 size-144 rounded-full bg-sky-100/60 blur-3xl dark:bg-sky-500/5" />
      </div>

      <header className="flex items-center justify-between px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 lg:invisible">
          <LogoMark className="size-9 text-base" />
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Atod Posts
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:gap-20">
          <div className="hidden lg:block">
            <LogoMark className="size-14 text-2xl" />
            <div className="mt-10">
              <LoginShowcase />
            </div>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-pretty text-slate-600 dark:text-slate-400">
              Browse, search, create and edit posts in a fast, accessible
              dashboard that works on any screen.
            </p>
          </div>

          <div className="mx-auto w-full max-w-md lg:mr-0">
            <div className="sm:rounded-3xl sm:border sm:border-slate-200/80 sm:bg-white/90 sm:p-10 sm:shadow-xl sm:shadow-slate-900/5 sm:backdrop-blur-sm sm:dark:border-slate-800 sm:dark:bg-slate-900/80">
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                <ShieldIcon width={22} height={22} />
              </span>
              <h1 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-slate-500 sm:text-base dark:text-slate-400">
                Sign in to manage your posts.
              </p>

              <div className="mt-8">
                <Suspense
                  fallback={<div className="h-88" aria-hidden="true" />}
                >
                  <LoginForm />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
