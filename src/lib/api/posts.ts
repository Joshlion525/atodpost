import type { Post, PostInput } from "@/types/post";
import { apiClient } from "./client";

export async function getPosts(): Promise<Post[]> {
  const { data } = await apiClient.get<Post[]>("/posts");
  return data;
}

export async function getPost(id: number): Promise<Post> {
  const { data } = await apiClient.get<Post>(`/posts/${id}`);
  return data;
}

export async function createPost(input: PostInput): Promise<Post> {
  const { data } = await apiClient.post<Post>("/posts", input);
  return data;
}

export async function updatePost(id: number, input: PostInput): Promise<Post> {
  const { data } = await apiClient.put<Post>(`/posts/${id}`, { id, ...input });
  return data;
}

export async function deletePost(id: number): Promise<void> {
  await apiClient.delete(`/posts/${id}`);
}
