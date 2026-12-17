import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type Resource, words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { colorConfig } from "../CompoundResourceStatus/config";
import { ResourceStateIcons } from "./ResourceStateIcons";

const status = (overrides: Partial<Resource.ResourceState> = {}): Resource.ResourceState => ({
  isDeploying: false,
  isOrphan: false,
  lastHandlerRun: "SUCCESSFUL",
  compliance: "COMPLIANT",
  blocked: "NOT_BLOCKED",
  lastHandlerRunAt: null,
  ...overrides,
});

const iconColors = () =>
  Array.from(
    screen
      .getByRole("button", { name: words("resources.button.statusDetails") })
      .querySelectorAll("svg")
  )
    .map((icon) => icon.style.color)
    .filter(Boolean);

describe("ResourceStateIcons", () => {
  it("colors the icons by state", () => {
    renderWithProviders(<ResourceStateIcons status={status()} requiresLength={0} />);

    expect(iconColors()).toEqual([
      colorConfig.not_blocked,
      colorConfig.compliant,
      colorConfig.successful,
    ]);
  });

  it("greys out the icons of an orphan", () => {
    renderWithProviders(
      <ResourceStateIcons status={status({ isOrphan: true })} requiresLength={0} />
    );

    expect(iconColors()).toHaveLength(3);
    expect(iconColors()).not.toContain(colorConfig.successful);
    expect(new Set(iconColors()).size).toBe(1);
  });

  it("opens the state details on click", async () => {
    renderWithProviders(
      <ResourceStateIcons status={status({ isDeploying: true })} requiresLength={2} />
    );

    await userEvent.click(
      screen.getByRole("button", { name: words("resources.button.statusDetails") })
    );

    expect(await screen.findByText(words("resources.popover.title"))).toBeVisible();
    expect(screen.getByText(words("resources.popover.deploying"))).toBeVisible();
    expect(screen.getByText(`2 ${words("resources.popover.requirements")}`)).toBeVisible();
  });
});
