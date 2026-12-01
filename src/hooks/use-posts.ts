"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPost, deletePost, getPost, getPosts, updatePost } from "@/lib/api/posts";
import { isLocalPost, nextPostId } from "@/lib/posts";
import type { Post, PostInput } from "@/types/post";

export const postKeys = {
  all: ["posts"] as const,
  list: () => [...postKeys.all, "list"] as const,
  detail: (id: number) => [...postKeys.all, "detail", id] as const,
};

export function usePosts() {
  return useQuery({ queryKey: postKeys.list(), queryFn: getPosts });
}

export function usePost(id: number) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPost(id),
    initialData: () => queryClient.getQueryData<Post[]>(postKeys.list())?.find((p) => p.id === id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

interface CreatePostVariables {
  input: PostInput;
  authorName?: string;
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ input, authorName }: CreatePostVariables): Promise<Post> => {
      const created = await createPost(input);
      const cached = queryClient.getQueryData<Post[]>(postKeys.list()) ?? [];
      return { ...created, id: nextPostId(cached, created.id), ...(authorName ? { authorName } : {}) };
    },
    onSuccess: (post) => {
      queryClient.setQueryData<Post[]>(postKeys.list(), (old) => (old ? [post, ...old] : old));
      queryClient.setQueryData(postKeys.detail(post.id), post);
    },
  });
}

interface UpdatePostVariables {
  id: number;
  input: PostInput;
}

export function useUpdatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: UpdatePostVariables): Promise<Post> =>
      isLocalPost(id) ? Promise.resolve({ id, ...input }) : updatePost(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all });
      const previousList = queryClient.getQueryData<Post[]>(postKeys.list());
      const previousPost = queryClient.getQueryData<Post>(postKeys.detail(id));

      queryClient.setQueryData<Post[]>(postKeys.list(), (old) =>
        old?.map((post) => (post.id === id ? { ...post, ...input } : post)),
      );
      queryClient.setQueryData<Post>(postKeys.detail(id), (old) => (old ? { ...old, ...input } : old));

      return { previousList, previousPost };
    },
    onError: (_error, { id }, context) => {
      queryClient.setQueryData(postKeys.list(), context?.previousList);
      queryClient.setQueryData(postKeys.detail(id), context?.previousPost);
    },
    onSuccess: (saved, { id }, context) => {
      const previous = context?.previousPost ?? context?.previousList?.find((p) => p.id === id);
      const post: Post = { ...previous, ...saved, id };
      queryClient.setQueryData<Post[]>(postKeys.list(), (old) => old?.map((p) => (p.id === id ? post : p)));
      queryClient.setQueryData(postKeys.detail(id), post);
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePost(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all });
      const previousList = queryClient.getQueryData<Post[]>(postKeys.list());
      queryClient.setQueryData<Post[]>(postKeys.list(), (old) => old?.filter((post) => post.id !== id));
      return { previousList };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(postKeys.list(), context?.previousList);
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: postKeys.detail(id) });
    },
  });
}
