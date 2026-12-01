import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as postsApi from "@/lib/api/posts";
import * as usersApi from "@/lib/api/users";
import { renderWithProviders } from "@/test/render";
import { PostDetails } from "./post-details";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/posts/3",
  useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/api/posts");
vi.mock("@/lib/api/users");
const api = vi.mocked(postsApi);

describe("<PostDetails />", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(usersApi).getUsers.mockResolvedValue([{ id: 1, name: "Leanne Graham", username: "Bret", email: "leanne@example.com" }]);
  });

  it("shows the author's name instead of the user id", async () => {
    api.getPost.mockResolvedValue({ id: 3, userId: 1, title: "Seeded post 3", body: "Body for post 3." });
    renderWithProviders(<PostDetails id={3} />);

    // Shown under the title and in the "About this post" panel.
    expect(await screen.findAllByText("Leanne Graham")).toHaveLength(2);
    expect(screen.queryByText("User ID")).not.toBeInTheDocument();
  });

  it("shows the body as paragraphs, treating single line breaks as soft wraps", async () => {
    api.getPost.mockResolvedValue({ id: 3, userId: 1, title: "Seeded post 3", body: "first line\nsame paragraph\n\nsecond paragraph" });
    renderWithProviders(<PostDetails id={3} />);

    expect(await screen.findByText("first line same paragraph")).toBeInTheDocument();
    expect(screen.getByText("second paragraph")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Seeded post 3" })).toBeInTheDocument();
  });

  it("deletes the post after confirming and goes back to the list", async () => {
    api.getPost.mockResolvedValue({ id: 3, userId: 1, title: "Seeded post 3", body: "Body for post 3." });
    api.deletePost.mockResolvedValue(undefined);
    renderWithProviders(<PostDetails id={3} />);

    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete post" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(api.deletePost).toHaveBeenCalledWith(3);
  });
});
