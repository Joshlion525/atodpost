import Link from "next/link";
import { EyeIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Post } from "@/types/post";

const iconButton =
  "inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white";

export interface PostActionsProps {
  post: Post;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
}

export function PostActions({ post, onEdit, onDelete }: PostActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Link href={`/posts/${post.id}`} className={iconButton} aria-label={`View post ${post.id}`} title="View">
        <EyeIcon width={18} height={18} />
      </Link>
      <button type="button" onClick={() => onEdit(post)} className={iconButton} aria-label={`Edit post ${post.id}`} title="Edit">
        <PencilIcon width={18} height={18} />
      </button>
      <button
        type="button"
        onClick={() => onDelete(post)}
        className={cn(iconButton, "hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400")}
        aria-label={`Delete post ${post.id}`}
        title="Delete"
      >
        <TrashIcon width={18} height={18} />
      </button>
    </div>
  );
}
