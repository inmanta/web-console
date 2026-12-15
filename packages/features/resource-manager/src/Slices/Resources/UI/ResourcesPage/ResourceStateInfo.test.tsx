import { screen } from "@testing-library/react";
import { type Resource, words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ResourceStateInfo } from "./ResourceStateInfo";
import type { ResourceRow } from "./ResourcesTableRow";

function makeRow(status: Partial<Resource.ResourceState> = {}): ResourceRow {
  return {
    id: "std::File[agent1,path=/tmp/1]",
    type: "std::File",
    agent: "agent1",
    value: "/tmp/1",
    requiresLength: 0,
    status: {
      isDeploying: false,
      isOrphan: false,
      lastHandlerRun: "SUCCESSFUL",
      compliance: "COMPLIANT",
      blocked: "NOT_BLOCKED",
      lastHandlerRunAt: "2026-04-17T12:00:00.000000+00:00",
      ...status,
    },
  };
}

const lastDeployed = words("resources.popover.lastDeployed");
const never = words("resources.popover.neverDeployed");

describe("ResourceStateInfo", () => {
  it("shows the date of the last deploy", () => {
    renderWithProviders(<ResourceStateInfo row={makeRow()} />);

    expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
      /2026\/04\/17/
    );
    expect(screen.queryByText(never)).not.toBeInTheDocument();
  });

  it.each([null, undefined])(
    "shows Never when the resource never deployed (lastHandlerRunAt: %s)",
    (lastHandlerRunAt) => {
      renderWithProviders(
        <ResourceStateInfo row={makeRow({ lastHandlerRun: "NEW", lastHandlerRunAt })} />
      );

      expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
        lastDeployed + never
      );
      expect(screen.queryByText(/Invalid Date/)).not.toBeInTheDocument();
    }
  );

  it("shows Never for an orphan that never deployed", () => {
    renderWithProviders(
      <ResourceStateInfo row={makeRow({ isOrphan: true, lastHandlerRunAt: null })} />
    );

    expect(screen.getByText("Orphan")).toBeVisible();
    expect(screen.getByText(lastDeployed.trim(), { exact: false })).toHaveTextContent(
      lastDeployed + never
    );
    expect(screen.queryByText(/Invalid Date/)).not.toBeInTheDocument();
  });
});
