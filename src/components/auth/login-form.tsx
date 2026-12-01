"use client";

import { Form, Formik } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-fields";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from "@/components/ui/icons";
import { useLogin } from "@/hooks/use-auth";
import { useToast } from "@/providers/toast-provider";
import { getErrorMessage } from "@/lib/api/errors";
import { NAME_MAX_LENGTH, safeRedirectPath } from "@/lib/auth/session";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";

const initialValues: LoginValues = { name: "", email: "", password: "" };
const labelClasses = "text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400";
const inputClasses = "h-12";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(values: LoginValues) {
    try {
      await login.mutateAsync(values);
      router.replace(safeRedirectPath(searchParams.get("from")));
      router.refresh();
    } catch (error) {
      toast.error("Couldn't sign in", getErrorMessage(error, "Please try again."));
    }
  }

  return (
    <Formik<LoginValues> initialValues={initialValues} validationSchema={loginSchema} onSubmit={handleSubmit}>
      {({ isSubmitting }) => (
        <Form noValidate className="space-y-5">
          <TextField
            name="name"
            type="text"
            label="Name"
            autoComplete="name"
            placeholder="Jane Doe"
            maxLength={NAME_MAX_LENGTH}
            required
            data-autofocus
            leadingIcon={<UserIcon width={18} height={18} />}
            labelClassName={labelClasses}
            className={inputClasses}
          />
          <TextField
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            leadingIcon={<MailIcon width={18} height={18} />}
            labelClassName={labelClasses}
            className={inputClasses}
          />
          <TextField
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            leadingIcon={<LockIcon width={18} height={18} />}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOffIcon width={18} height={18} /> : <EyeIcon width={18} height={18} />}
              </button>
            }
            labelClassName={labelClasses}
            className={inputClasses}
          />
          <Button
            type="submit"
            size="lg"
            className="group w-full shadow-md shadow-indigo-600/20 cursor-pointer"
            isLoading={isSubmitting}
            loadingText="Signing in…"
          >
            Sign in
            <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-0.5" />
          </Button>
        </Form>
      )}
    </Formik>
  );
}
