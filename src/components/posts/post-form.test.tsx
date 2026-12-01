import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PostForm } from "./post-form";

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  render(<PostForm submitLabel="Create post" submittingLabel="Creating…" onSubmit={onSubmit} onCancel={() => {}} />);
  return { onSubmit };
}

describe("<PostForm />", () => {
  it("labels every field", () => {
    setup();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/body/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/user id/i)).toBeInTheDocument();
  });

  it("shows an error under each field when submitted empty", async () => {
    const { onSubmit } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Create post" }));

    expect(await screen.findByText("Title is required")).toBeInTheDocument();
    expect(screen.getByText("Body is required")).toBeInTheDocument();
    expect(screen.getByText("User ID is required")).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits trimmed values with a numeric user id", async () => {
    const { onSubmit } = setup();
    await userEvent.type(screen.getByLabelText(/title/i), "  My new post ");
    await userEvent.type(screen.getByLabelText(/body/i), "This body is long enough.");
    await userEvent.selectOptions(screen.getByLabelText(/user id/i), "7");
    await userEvent.click(screen.getByRole("button", { name: "Create post" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ title: "My new post", body: "This body is long enough.", userId: 7 }),
    );
  });

  it("disables submit while the request is in progress and shows failures", async () => {
    let reject: (error: Error) => void = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((_, r) => (reject = r)));
    setup(onSubmit);
    await userEvent.type(screen.getByLabelText(/title/i), "Valid title");
    await userEvent.type(screen.getByLabelText(/body/i), "Valid body text");
    await userEvent.selectOptions(screen.getByLabelText(/user id/i), "1");
    await userEvent.click(screen.getByRole("button", { name: "Create post" }));

    const busyButton = await screen.findByRole("button", { name: "Creating…" });
    expect(busyButton).toBeDisabled();

    reject(new Error("Server exploded"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Server exploded");
    expect(screen.getByRole("button", { name: "Create post" })).toBeEnabled();
  });
});
