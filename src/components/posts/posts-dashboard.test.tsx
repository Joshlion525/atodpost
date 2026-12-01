import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as postsApi from "@/lib/api/posts";
import { renderWithProviders } from "@/test/render";
import type { Post } from "@/types/post";
import { PostsDashboard } from "./posts-dashboard";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/api/posts");
const api = vi.mocked(postsApi);

const posts: Post[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  userId: (i % 10) + 1,
  title: `Seeded post ${i + 1}`,
  body: `Body for post ${i + 1}, long enough to preview.`,
}));

/** The desktop table (cards for phones are also rendered but hidden by CSS). */
const table = () => screen.getByRole("table");
const rowIds = () =>
  within(table())
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent);

describe("<PostsDashboard />", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("shows a loading state, then the first 10 posts", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);

    expect(screen.getByText("Loading posts…")).toBeInTheDocument();
    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(rowIds()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    expect(screen.getByText(/Showing/)).toHaveTextContent("Showing 1–10 of 25");
  });

  it("paginates to the next page", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(rowIds()).toEqual(["21", "22", "23", "24", "25"]);
  });

  it("filters by title", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.type(screen.getByLabelText("Search posts by title"), "post 2");
    expect(rowIds()).toEqual(["2", "20", "21", "22", "23", "24", "25"]);
  });

  it("shows an error with a working retry button", async () => {
    api.getPosts.mockRejectedValueOnce(new Error("Network down")).mockResolvedValueOnce(posts);
    renderWithProviders(<PostsDashboard />);

    expect(await screen.findByText("We couldn't load the posts")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByRole("table")).toBeInTheDocument();
  });

  it("shows an empty state when there are no posts", async () => {
    api.getPosts.mockResolvedValue([]);
    renderWithProviders(<PostsDashboard />);
    expect(await screen.findByText("No posts yet")).toBeInTheDocument();
  });

  it("creates a post and shows it at the top of the table", async () => {
    api.getPosts.mockResolvedValue(posts);
    api.createPost.mockImplementation(async (input) => ({ id: 101, ...input }));
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(screen.getAllByRole("button", { name: "Create post" })[0]);
    const dialog = screen.getByRole("dialog", { name: "Create post" });
    await userEvent.type(within(dialog).getByLabelText(/title/i), "Brand new post");
    await userEvent.type(within(dialog).getByLabelText(/body/i), "Created from a test.");
    await userEvent.selectOptions(within(dialog).getByLabelText(/user id/i), "2");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create post" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(api.createPost).toHaveBeenCalledWith({ title: "Brand new post", body: "Created from a test.", userId: 2 });
    expect(rowIds()[0]).toBe("101");
    expect(within(table()).getByText("Brand new post")).toBeInTheDocument();
    expect(screen.getByText("Post created")).toBeInTheDocument();
  });

  it("keeps the form open and shows an error when creating fails", async () => {
    api.getPosts.mockResolvedValue(posts);
    api.createPost.mockRejectedValue(new Error("Could not reach the server"));
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(screen.getAllByRole("button", { name: "Create post" })[0]);
    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/title/i), "Will fail");
    await userEvent.type(within(dialog).getByLabelText(/body/i), "This request fails.");
    await userEvent.selectOptions(within(dialog).getByLabelText(/user id/i), "1");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create post" }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Could not reach the server");
    expect(rowIds()[0]).toBe("1");
  });

  it("removes a post after confirming delete", async () => {
    api.getPosts.mockResolvedValue(posts);
    api.deletePost.mockResolvedValue(undefined);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(within(table()).getByRole("button", { name: "Delete post 3" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete post" }));

    await waitFor(() => expect(rowIds()).not.toContain("3"));
    expect(api.deletePost).toHaveBeenCalledWith(3);
  });
});
