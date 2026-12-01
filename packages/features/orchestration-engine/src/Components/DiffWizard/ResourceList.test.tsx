import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ResourceList } from "./ResourceList";
import { getResourceListRow, getResourceListRows } from "./Test/resourceListQueries";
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
});
