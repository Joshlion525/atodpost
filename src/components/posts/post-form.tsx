"use client";

import { Form, Formik, type FormikHelpers } from "formik";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ReadOnlyField, TextAreaField, TextField } from "@/components/ui/form-fields";
import { LockIcon } from "@/components/ui/icons";
import { getErrorMessage } from "@/lib/api/errors";
import { emptyPostValues, postSchema, TITLE_MAX, toPostContent, type PostFormValues } from "@/lib/validation/post";
import type { PostContent } from "@/types/post";

interface FormStatus {
  error?: string;
}

export interface PostFormProps {
  initialValues?: PostFormValues;
  author: string;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (content: PostContent) => Promise<void>;
  onCancel: () => void;
}

export function PostForm({ initialValues = emptyPostValues, author, submitLabel, submittingLabel, onSubmit, onCancel }: PostFormProps) {
  async function handleSubmit(values: PostFormValues, helpers: FormikHelpers<PostFormValues>) {
    helpers.setStatus({});
    try {
      await onSubmit(toPostContent(values));
    } catch (error) {
      helpers.setStatus({ error: getErrorMessage(error, "We couldn't save the post. Please try again.") } satisfies FormStatus);
    }
  }

  return (
    <Formik<PostFormValues> initialValues={initialValues} validationSchema={postSchema} onSubmit={handleSubmit}>
      {({ isSubmitting, values, status }) => {
        const formStatus = status as FormStatus | undefined;
        return (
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
            <ReadOnlyField label="Author" value={author} icon={<LockIcon width={16} height={16} />} hint="Set automatically and can't be changed." />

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
