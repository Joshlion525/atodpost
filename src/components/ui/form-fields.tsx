"use client";

import { useField } from "formik";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const controlClasses =
  "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900";

const borderClasses = (invalid: boolean) =>
  invalid
    ? "border-red-500 focus-visible:outline-red-500 dark:border-red-500"
    : "border-slate-300 focus-visible:border-indigo-500 dark:border-slate-700";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: ReactNode;
  hintId: string;
  error?: string;
  errorId: string;
  required?: boolean;
  children: ReactNode;
}

/** Label, hint and error text shared by every field. */
function FieldShell({ id, label, hint, hintId, error, errorId, required, children }: FieldShellProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
        {required && (
          <span className="text-red-600 dark:text-red-400" aria-hidden="true">
            {" "}*
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/** Wires a Formik field to ids and ARIA attributes. Errors only show once a field is touched. */
function useFieldA11y(name: string, hint?: ReactNode) {
  const [field, meta] = useField<string>(name);
  const id = useId();
  const error = meta.touched && meta.error ? meta.error : undefined;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  return {
    field,
    error,
    shell: { id, hintId, errorId, error },
    aria: { id, "aria-invalid": Boolean(error), "aria-describedby": describedBy },
  };
}

interface CommonProps {
  name: string;
  label: string;
  hint?: ReactNode;
}

export function TextField({ name, label, hint, className, ...props }: CommonProps & Omit<InputHTMLAttributes<HTMLInputElement>, "name">) {
  const { field, error, shell, aria } = useFieldA11y(name, hint);
  return (
    <FieldShell label={label} hint={hint} required={props.required} {...shell}>
      <input {...field} {...props} {...aria} className={cn(controlClasses, borderClasses(Boolean(error)), className)} />
    </FieldShell>
  );
}

export function TextAreaField({ name, label, hint, className, ...props }: CommonProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const { field, error, shell, aria } = useFieldA11y(name, hint);
  return (
    <FieldShell label={label} hint={hint} required={props.required} {...shell}>
      <textarea {...field} {...props} {...aria} className={cn(controlClasses, borderClasses(Boolean(error)), "min-h-32 resize-y", className)} />
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({
  name,
  label,
  hint,
  options,
  placeholder,
  className,
  ...props
}: CommonProps & { options: SelectOption[]; placeholder?: string } & Omit<SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  const { field, error, shell, aria } = useFieldA11y(name, hint);
  return (
    <FieldShell label={label} hint={hint} required={props.required} {...shell}>
      <select {...field} {...props} {...aria} className={cn(controlClasses, borderClasses(Boolean(error)), "pr-8", className)}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
