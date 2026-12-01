import type { Metadata } from "next";
import { Suspense } from "react";
import { PostDetailsFromParams, PostDetailsSkeleton } from "@/components/posts/post-details";

export const metadata: Metadata = { title: "Post details" };

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<PostDetailsSkeleton />}>
      <PostDetailsFromParams params={params} />
    </Suspense>
  );
}
