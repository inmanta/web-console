import { render, screen } from "@testing-library/react";
import { ListDetailPanel } from "./ListDetailPanel";

describe("ListDetailPanel", () => {
  it("shows the list and the details, with a handle to resize them", () => {
    render(<ListDetailPanel list="The list" details="The details" />);

    expect(screen.getByText("The list")).toBeVisible();
    expect(screen.getByText("The details")).toBeVisible();
    expect(screen.getByRole("separator", { name: "Resize" })).toBeVisible();
  });
});
