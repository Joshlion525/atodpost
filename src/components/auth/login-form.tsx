"use client";

import { Form, Formik, type FormikHelpers } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-fields";
import { useLogin } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api/errors";
import { MOCK_USERS } from "@/lib/auth/mock-users";
import { safeRedirectPath } from "@/lib/auth/session";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

const initialValues: LoginValues = { email: "", password: "" };

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();

  async function handleSubmit(values: LoginValues, helpers: FormikHelpers<LoginValues>) {
    helpers.setStatus(undefined);
    try {
      await login.mutateAsync(values);
      router.replace(safeRedirectPath(searchParams.get("from")));
      router.refresh();
    } catch (error) {
      helpers.setStatus(getErrorMessage(error, "We couldn't sign you in. Please try again."));
    }
  }

  return (
    <Formik<LoginValues> initialValues={initialValues} validationSchema={loginSchema} onSubmit={handleSubmit}>
      {({ isSubmitting, status, setValues, setTouched, setStatus }) => (
        <div className="space-y-6">
          <Form noValidate className="space-y-5">
            <TextField name="email" type="email" label="Email" autoComplete="email" placeholder="you@example.com" required data-autofocus />
            <TextField name="password" type="password" label="Password" autoComplete="current-password" placeholder="••••••••" required />
            {typeof status === "string" && <Alert tone="error">{status}</Alert>}
            <Button type="submit" className="w-full" isLoading={isSubmitting} loadingText="Signing in…">
              Sign in
            </Button>
          </Form>

          <section aria-labelledby="demo-accounts-heading" className="rounded-xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
            <h2 id="demo-accounts-heading" className="text-sm font-semibold text-slate-900 dark:text-white">
              Demo accounts
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">These are mocked users. Pick one to fill in the form.</p>
            <ul className="mt-3 space-y-2">
              {MOCK_USERS.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus(undefined);
                      void setValues({ email: user.email, password: user.password }, false);
                      void setTouched({}, false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-xs text-slate-900 dark:text-white">{user.email}</span>
                      <span className="block font-mono text-xs text-slate-500 dark:text-slate-400">{user.password}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {user.role}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Formik>
  );
}
