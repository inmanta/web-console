import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type HaltOrResume, words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { useHaltOrResumeModal } from "./useHaltOrResumeModal";

const setup = (action: HaltOrResume) => {
  const onConfirm = vi.fn();
  const Component: React.FC = () => {
    const triggerHaltOrResumeModal = useHaltOrResumeModal(onConfirm);

    return <button onClick={() => triggerHaltOrResumeModal(action)}>Open</button>;
  };

  renderWithProviders(<Component />);

  return { onConfirm };
};

describe("useHaltOrResumeModal", () => {
  it("asks to confirm halting and calls onConfirm with halt on Yes", async () => {
    const { onConfirm } = setup("halt");

    await userEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(await screen.findByText(words("environment.halt.details"))).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: words("yes") }));

    expect(onConfirm).toHaveBeenCalledWith("halt");
  });

  it("closes without calling onConfirm on No", async () => {
    const { onConfirm } = setup("resume");

    await userEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(await screen.findByText(words("environment.resume.details"))).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: words("no") }));

    await waitFor(() =>
      expect(screen.queryByText(words("environment.resume.details"))).not.toBeInTheDocument()
    );
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
