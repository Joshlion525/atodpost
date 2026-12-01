"use client";

import { useField } from "formik";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// 16px text on phones stops iOS Safari zooming in when a field is focused.
const controlClasses =
  "block w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 sm:text-sm shadow-sm placeholder:text-slate-400 transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900";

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
  labelClassName?: string;
  children: ReactNode;
}

/** Label, hint and error text shared by every field. */
function FieldShell({ id, label, hint, hintId, error, errorId, required, labelClassName, children }: FieldShellProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={cn("block", labelClassName ?? "text-sm font-medium text-slate-700 dark:text-slate-200")}>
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

interface TextFieldProps extends CommonProps, Omit<InputHTMLAttributes<HTMLInputElement>, "name"> {
  /** Decorative icon shown inside the input, on the left. */
  leadingIcon?: ReactNode;
  /** Interactive content inside the input, on the right (e.g. a show-password button). */
  trailing?: ReactNode;
  /** Replaces the default label styles. */
  labelClassName?: string;
}

export function TextField({ name, label, hint, className, leadingIcon, trailing, labelClassName, ...props }: TextFieldProps) {
  const { field, error, shell, aria } = useFieldA11y(name, hint);
  const input = (
    <input
      {...field}
      {...props}
      {...aria}
      className={cn(controlClasses, borderClasses(Boolean(error)), leadingIcon ? "pl-10" : null, trailing ? "pr-11" : null, className)}
    />
  );
  return (
    <FieldShell label={label} hint={hint} required={props.required} labelClassName={labelClassName} {...shell}>
      {leadingIcon || trailing ? (
        <div className="relative">
          {leadingIcon && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 left-3 flex items-center",
                error ? "text-red-500" : "text-slate-400 dark:text-slate-500",
              )}
            >
              {leadingIcon}
            </span>
          )}
          {input}
          {trailing && <span className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</span>}
        </div>
      ) : (
        input
      )}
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

interface ReadOnlyFieldProps {
  label: string;
  value: string;
  hint?: ReactNode;
  /** Shown on the right, e.g. a lock to signal the value can't be changed. */
  icon?: ReactNode;
}

/**
 * Shows a value the user can see and copy but not change. It's a real read-only input,
 * so it is labelled, focusable and announced as read-only by screen readers.
 */
export function ReadOnlyField({ label, value, hint, icon }: ReadOnlyFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <FieldShell id={id} label={label} hint={hint} hintId={hintId} errorId={`${id}-error`}>
      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          readOnly
          aria-readonly="true"
          aria-describedby={hint ? hintId : undefined}
          className={cn(
            "block w-full cursor-default rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-700 shadow-none sm:text-sm dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300",
            icon ? "pr-10" : null,
          )}
        />
        {icon && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400 dark:text-slate-500">
            {icon}
          </span>
        )}
      </div>
    </FieldShell>
  );
}
