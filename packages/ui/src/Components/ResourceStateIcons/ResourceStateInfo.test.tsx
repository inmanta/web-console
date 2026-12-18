import { screen } from "@testing-library/react";
import { type Resource, words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ResourceStateInfo } from "./ResourceStateInfo";

function makeProps(overrides: Partial<Resource.ResourceState> = {}): {
  state: Resource.ResourceState;
  requiresLength: number;
} {
  return {
    requiresLength: 0,
    state: {
      isDeploying: false,
      isOrphan: false,
      lastHandlerRun: "SUCCESSFUL",
      compliance: "COMPLIANT",
      blocked: "NOT_BLOCKED",
      lastHandlerRunAt: "2026-04-17T12:00:00.000000+00:00",
      ...overrides,
    },
  };
}

const lastDeployed = words("resources.popover.lastDeployed");
const never = words("resources.popover.neverDeployed");

describe("ResourceStateInfo", () => {
  it("shows the date of the last deploy", () => {
    renderWithProviders(<ResourceStateInfo {...makeProps()} />);

    expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
      /2026\/04\/17/
    );
    expect(screen.queryByText(never)).not.toBeInTheDocument();
  });

  it.each([null, undefined])(
    "shows Never when the resource never deployed (lastHandlerRunAt: %s)",
    (lastHandlerRunAt) => {
      renderWithProviders(
        <ResourceStateInfo {...makeProps({ lastHandlerRun: "NEW", lastHandlerRunAt })} />
      );

      expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
        lastDeployed + never
      );
      expect(screen.queryByText(/Invalid Date/)).not.toBeInTheDocument();
    }
  );

  it("shows Never for an orphan that never deployed", () => {
    renderWithProviders(
      <ResourceStateInfo {...makeProps({ isOrphan: true, lastHandlerRunAt: null })} />
    );

    expect(screen.getByText("Orphan")).toBeVisible();
    expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
      lastDeployed + never
    );
    expect(screen.queryByText(/Invalid Date/)).not.toBeInTheDocument();
  });
});
