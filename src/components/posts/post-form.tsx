"use client";

import { Form, Formik, type FormikHelpers } from "formik";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField, type SelectOption } from "@/components/ui/form-fields";
import { getErrorMessage } from "@/lib/api/errors";
import {
  emptyPostValues,
  postSchema,
  TITLE_MAX,
  toPostInput,
  USER_ID_MAX,
  USER_ID_MIN,
  type PostFormValues,
} from "@/lib/validation/post";
import type { PostInput } from "@/types/post";

const USER_OPTIONS: SelectOption[] = Array.from({ length: USER_ID_MAX - USER_ID_MIN + 1 }, (_, i) => {
  const id = String(i + USER_ID_MIN);
  return { value: id, label: `User ${id}` };
});

interface FormStatus {
  error?: string;
}

export interface PostFormProps {
  initialValues?: PostFormValues;
  submitLabel: string;
  submittingLabel: string;
  /** Should throw on failure; the form shows the error and stays open. */
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel: () => void;
}

/** Shared by create and edit. Formik handles state, Yup handles validation. */
export function PostForm({ initialValues = emptyPostValues, submitLabel, submittingLabel, onSubmit, onCancel }: PostFormProps) {
  async function handleSubmit(values: PostFormValues, helpers: FormikHelpers<PostFormValues>) {
    helpers.setStatus({});
    try {
      await onSubmit(toPostInput(values));
    } catch (error) {
      helpers.setStatus({ error: getErrorMessage(error, "We couldn't save the post. Please try again.") } satisfies FormStatus);
    }
  }

  return (
    <Formik<PostFormValues> initialValues={initialValues} validationSchema={postSchema} onSubmit={handleSubmit}>
      {({ isSubmitting, values, status }) => {
        const formStatus = status as FormStatus | undefined;
        return (
          // noValidate: Yup handles validation, so the browser's own popups stay out of the way.
          <Form noValidate className="space-y-5">
            <TextField
              name="title"
              label="Title"
              required
              autoComplete="off"
              placeholder="A short, descriptive title"
              maxLength={TITLE_MAX + 20}
              hint={`${values.title.trim().length}/${TITLE_MAX} characters`}
              data-autofocus
            />
            <TextAreaField
              name="body"
              label="Body"
              required
              rows={5}
              placeholder="What is this post about? (at least 10 characters)"
            />
            <SelectField name="userId" label="User ID" required placeholder="Select a user" options={USER_OPTIONS} />

            {formStatus?.error && (
              <Alert tone="error" title="Something went wrong">
                {formStatus.error}
              </Alert>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
              <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting} loadingText={submittingLabel}>
                {submitLabel}
              </Button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
