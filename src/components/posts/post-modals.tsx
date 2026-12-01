"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useCreatePost, useDeletePost, useUpdatePost } from "@/hooks/use-posts";
import { getErrorMessage } from "@/lib/api/errors";
import { truncate } from "@/lib/posts";
import { toFormValues } from "@/lib/validation/post";
import { useToast } from "@/providers/toast-provider";
import type { Post } from "@/types/post";
import { PostForm } from "./post-form";

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (post: Post) => void;
}

export function CreatePostModal({ open, onClose, onCreated }: CreatePostModalProps) {
  const createPost = useCreatePost();
  const toast = useToast();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create post"
      description="New posts appear at the top of the table."
      preventClose={createPost.isPending}
    >
      <PostForm
        submitLabel="Create post"
        submittingLabel="Creating…"
        onCancel={onClose}
        onSubmit={async (input) => {
          const post = await createPost.mutateAsync(input);
          toast.success("Post created", `“${truncate(post.title, 48)}” was added as post #${post.id}.`);
          onCreated?.(post);
          onClose();
        }}
      />
    </Modal>
  );
}

interface EditPostModalProps {
  post: Post | null;
  onClose: () => void;
}

export function EditPostModal({ post, onClose }: EditPostModalProps) {
  const updatePost = useUpdatePost();
  const toast = useToast();

  return (
    <Modal
      open={post !== null}
      onClose={onClose}
      title={post ? `Edit post #${post.id}` : "Edit post"}
      preventClose={updatePost.isPending}
    >
      {post && (
        <PostForm
          initialValues={toFormValues(post)}
          submitLabel="Save changes"
          submittingLabel="Saving…"
          onCancel={onClose}
          onSubmit={async (input) => {
            await updatePost.mutateAsync({ id: post.id, input });
            toast.success("Post updated", `Changes to post #${post.id} were saved.`);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}

interface DeletePostDialogProps {
  post: Post | null;
  onClose: () => void;
  onDeleted?: (post: Post) => void;
}

/**
 * Confirms a delete. The row disappears straight away (optimistic update)
 * and comes back with an error message if the request fails.
 */
export function DeletePostDialog({ post, onClose, onDeleted }: DeletePostDialogProps) {
  const deletePost = useDeletePost();
  const toast = useToast();

  function handleConfirm() {
    if (!post) return;
    const target = post;
    deletePost.mutate(target.id, {
      onSuccess: () => {
        toast.success("Post deleted", `Post #${target.id} was removed.`);
        onDeleted?.(target);
      },
      onError: (error) => toast.error(`Couldn't delete post #${target.id}`, getErrorMessage(error)),
    });
    onClose();
  }

  return (
    <Modal open={post !== null} onClose={onClose} title="Delete post?" size="sm">
      {post && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <span className="font-medium text-slate-900 dark:text-white">“{truncate(post.title, 80)}”</span> will be
            removed from the table. This can&apos;t be undone.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} data-autofocus>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirm}>
              Delete post
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
