import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <main className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">A</span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Sign in to Atod Posts</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use one of the demo accounts below.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* LoginForm reads ?from= so it can send you back where you started. */}
          <Suspense fallback={<div className="h-80" aria-hidden="true" />}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
