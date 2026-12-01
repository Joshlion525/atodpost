import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "@/lib/api/auth";
import * as postsApi from "@/lib/api/posts";
import * as usersApi from "@/lib/api/users";
import { renderWithProviders } from "@/test/render";
import type { Post } from "@/types/post";
import { Overview } from "./overview";

vi.mock("@/lib/api/auth");
vi.mock("@/lib/api/posts");
vi.mock("@/lib/api/users");

const posts: Post[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  userId: i < 8 ? 1 : 2,
  title: `post ${i + 1}`,
  body: "one two three four five six seven eight nine ten",
}));

describe("<Overview />", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(authApi).getSession.mockResolvedValue({ id: "amara@example.com", name: "Amara Okafor", email: "amara@example.com" });
    vi.mocked(postsApi).getPosts.mockResolvedValue(posts);
    vi.mocked(usersApi).getUsers.mockResolvedValue([
      { id: 2, name: "Ervin Howell", username: "Antonette", email: "ervin@example.com", company: { name: "Deckow-Crist" } },
      { id: 1, name: "Leanne Graham", username: "Bret", email: "leanne@example.com", company: { name: "Romaguera-Crona" } },
    ]);
  });

  it("greets the signed-in user and shows the post stats", async () => {
    renderWithProviders(<Overview />);

    expect(await screen.findByRole("heading", { level: 1, name: "Welcome back, Amara" })).toBeInTheDocument();
    const stats = screen.getByRole("region", { name: "Post statistics" });
    expect(await within(stats).findByText("12")).toBeInTheDocument();
    expect(within(stats).getByText("2")).toBeInTheDocument();
  });

  it("shows the newest post from each author with a Read more link", async () => {
    renderWithProviders(<Overview />);

    const latest = await screen.findByRole("region", { name: "Latest posts" });
    const links = await within(latest).findAllByRole("link", { name: /^Read more/ });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAccessibleName("Read more: post 12");
    expect(links[0]).toHaveAttribute("href", "/posts/12");
    expect(links[1]).toHaveAccessibleName("Read more: post 8");
  });

  it("lists authors with their post counts, most active first", async () => {
    renderWithProviders(<Overview />);

    const authors = await screen.findByRole("region", { name: "Authors" });
    const items = await within(authors).findAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Leanne Graham");
    expect(items[0]).toHaveTextContent("8 posts");
    expect(items[0]).toHaveTextContent("@Bret · Romaguera-Crona");
    expect(items[1]).toHaveTextContent("Ervin Howell");
    expect(items[1]).toHaveTextContent("4 posts");
  });
});
