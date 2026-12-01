import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "@/lib/api/auth";
import * as postsApi from "@/lib/api/posts";
import * as usersApi from "@/lib/api/users";
import { renderWithProviders } from "@/test/render";
import type { Post } from "@/types/post";
import { PostsDashboard } from "./posts-dashboard";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/api/posts");
vi.mock("@/lib/api/users");
vi.mock("@/lib/api/auth");
const api = vi.mocked(postsApi);
const usersMock = vi.mocked(usersApi);

const posts: Post[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  userId: (i % 10) + 1,
  title: `Seeded post ${i + 1}`,
  body: `Body for post ${i + 1}, long enough to preview.`,
}));

/** The desktop table (cards for phones are also rendered but hidden by CSS). */
const table = () => screen.getByRole("table");
const rows = () => within(table()).getAllByRole("row").slice(1);
/** Post titles in table order, read from the title link in the second column. */
const rowTitles = () => rows().map((row) => within(within(row).getAllByRole("cell")[1]).getByRole("link").textContent);
const serials = () => rows().map((row) => within(row).getAllByRole("cell")[0].textContent);
const titles = (...ids: number[]) => ids.map((id) => `Seeded post ${id}`);

describe("<PostsDashboard />", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(authApi).getSession.mockResolvedValue({ id: "amara@example.com", name: "Amara Okafor", email: "amara@example.com" });
    usersMock.getUsers.mockResolvedValue([
      { id: 1, name: "Leanne Graham", username: "Bret", email: "leanne@example.com" },
      { id: 2, name: "Ervin Howell", username: "Antonette", email: "ervin@example.com" },
    ]);
  });

  it("shows the author's name for each post", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    // Posts 1–3 are by users 1–3; user 3 isn't in the mocked list, so it falls back to the id.
    await waitFor(() => expect(within(rows()[0]).getAllByRole("cell")[2]).toHaveTextContent("Leanne Graham"));
    expect(within(rows()[1]).getAllByRole("cell")[2]).toHaveTextContent("Ervin Howell");
    expect(within(rows()[2]).getAllByRole("cell")[2]).toHaveTextContent("User 3");
  });

  it("falls back to the user id when author names can't be loaded", async () => {
    usersMock.getUsers.mockRejectedValue(new Error("Network down"));
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    expect(within(rows()[0]).getAllByRole("cell")[2]).toHaveTextContent("User 1");
  });

  it("shows a loading state, then the first 10 posts", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);

    expect(screen.getByText("Loading posts…")).toBeInTheDocument();
    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(rowTitles()).toEqual(titles(1, 2, 3, 4, 5, 6, 7, 8, 9, 10));
    expect(serials()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    expect(screen.getByText(/Showing/)).toHaveTextContent("Showing 1–10 of 25");
  });

  it("paginates to the next page", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(rowTitles()).toEqual(titles(21, 22, 23, 24, 25));
    // Serial numbers keep counting across pages.
    expect(serials()).toEqual(["21", "22", "23", "24", "25"]);
  });

  it("filters by title", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.type(screen.getByLabelText("Search posts by title"), "post 2");
    expect(rowTitles()).toEqual(titles(2, 20, 21, 22, 23, 24, 25));
    expect(serials()).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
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

  it("creates a post by the signed-in user and shows it at the top of the table", async () => {
    api.getPosts.mockResolvedValue(posts);
    api.createPost.mockImplementation(async (input) => ({ id: 101, ...input }));
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    await userEvent.click(screen.getAllByRole("button", { name: "Create post" })[0]);
    const dialog = screen.getByRole("dialog", { name: "Create post" });
    await userEvent.type(within(dialog).getByLabelText(/title/i), "Brand new post");
    await userEvent.type(within(dialog).getByLabelText(/body/i), "Created from a test.");
    expect(within(dialog).queryByLabelText(/user/i)).not.toBeInTheDocument();
    expect(await within(dialog).findByDisplayValue("Amara Okafor")).toHaveAttribute("readonly");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create post" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // The API still gets a userId: a random JSONPlaceholder user from 1 to 10.
    expect(api.createPost).toHaveBeenCalledWith({ title: "Brand new post", body: "Created from a test.", userId: expect.any(Number) });
    const { userId } = api.createPost.mock.calls[0][0];
    expect(userId).toBeGreaterThanOrEqual(1);
    expect(userId).toBeLessThanOrEqual(10);
    expect(rowTitles()[0]).toBe("Brand new post");
    // …but the table shows the signed-in user as the author.
    expect(within(rows()[0]).getAllByRole("cell")[2]).toHaveTextContent("Amara Okafor");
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
    await userEvent.click(within(dialog).getByRole("button", { name: "Create post" }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Could not reach the server");
    expect(rowTitles()[0]).toBe("Seeded post 1");
  });

  it("links each row to its post, with no edit or delete buttons in the table", async () => {
    api.getPosts.mockResolvedValue(posts);
    renderWithProviders(<PostsDashboard />);
    await screen.findByRole("table");

    const firstRow = rows()[0];
    expect(within(firstRow).getByRole("link", { name: "Seeded post 1" })).toHaveAttribute("href", "/posts/1");
    expect(within(table()).queryByRole("button")).not.toBeInTheDocument();
  });
});
