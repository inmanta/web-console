import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { ResourceList } from "./ResourceList";
import {
  getResourceListGroupRows,
  getResourceListRow,
  getResourceListRows,
} from "./Test/resourceListQueries";
import { mockResourceListViewport } from "./Test/resourceListViewport";
import { Item } from "./types";

const items: Item[] = Array.from({ length: 100 }, (_item, index) => ({
  id: `std::File[a,path=/file-${index}]`,
  status: "added",
  entries: [],
}));

const ResourceListWithSelection: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <ResourceList
      groups={[{ status: "added", startIndex: 0, items }]}
      listedItems={items}
      selectedIndex={selectedIndex}
      onSelect={(resourceId) => setSelectedIndex(items.findIndex(({ id }) => id === resourceId))}
    />
  );
};

describe("ResourceList", () => {
  beforeEach(() => {
    mockResourceListViewport();
  });

  it("focuses the selected row when ArrowDown steps past the drawn rows", async () => {
    render(<ResourceListWithSelection />);

    await screen.findAllByRole("row", { selected: true });
    const drawnRowCount = getResourceListRows().length;

    expect(drawnRowCount).toBeLessThan(items.length);

    getResourceListRow(items[0].id).focus();
    for (let step = 0; step < drawnRowCount; step++) {
      await userEvent.keyboard("{ArrowDown}");
    }

    const selectedRow = getResourceListRow(items[drawnRowCount].id);

    await waitFor(() => expect(selectedRow).toHaveFocus());
    expect(selectedRow).toHaveAttribute("aria-selected", "true");
  });

  it("shows the status icon in each status group header", async () => {
    const unmodifiedItem: Item = {
      id: "std::File[a,path=/same]",
      status: "unmodified",
      entries: [],
    };

    render(
      <ResourceList
        groups={[
          { status: "added", startIndex: 0, items: [items[0]] },
          { status: "unmodified", startIndex: 1, items: [unmodifiedItem] },
        ]}
        listedItems={[items[0], unmodifiedItem]}
        selectedIndex={0}
        onSelect={() => {}}
      />
    );

    await screen.findAllByRole("row", { selected: true });
    const [addedHeader, unmodifiedHeader] = getResourceListGroupRows();

    expect(addedHeader).toHaveTextContent(words("desiredState.compare.status.added"));
    expect(within(addedHeader).getByTestId("DiffStatusIcon-added")).toBeInTheDocument();
    expect(unmodifiedHeader).toHaveTextContent(words("desiredState.compare.status.unmodified"));
    expect(within(unmodifiedHeader).getByTestId("DiffStatusIcon-unmodified")).toBeInTheDocument();
  });
});
