import type { Metadata } from "next";
import { Suspense } from "react";
import { PostsDashboard, PostsDashboardFallback } from "@/components/posts/posts-dashboard";

export const metadata: Metadata = { title: "Posts" };

export default function PostsPage() {
  // PostsDashboard reads the URL (?page, ?q), so it renders on the client inside Suspense.
  return (
    <Suspense fallback={<PostsDashboardFallback />}>
      <PostsDashboard />
    </Suspense>
  );
}
