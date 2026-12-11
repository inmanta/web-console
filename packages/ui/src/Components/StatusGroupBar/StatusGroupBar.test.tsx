import { render, screen } from "@testing-library/react";
import { StatusGroupBar } from "./StatusGroupBar";

describe("StatusGroupBar", () => {
  it("renders every segment at the same height", () => {
    render(
      <StatusGroupBar
        icon="compliance"
        title="Compliance"
        items={[
          { id: "a", value: 1, label: "A", backgroundColor: "green" },
          { id: "b", value: 2, label: "B", backgroundColor: "orange" },
        ]}
        aria-label="Bar"
      />
    );

    expect(screen.getByLabelText("LegendItem-a")).toHaveStyle({ height: "20px" });
    expect(screen.getByLabelText("LegendItem-b")).toHaveStyle({ height: "20px" });
  });

  it("shows a placeholder instead of the bar while the items load", () => {
    render(
      <StatusGroupBar
        icon="compliance"
        title="Compliance"
        items={undefined}
        loadingText="Loading"
        aria-label="Bar"
      />
    );

    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(screen.queryByLabelText("Bar")).not.toBeInTheDocument();
  });
});
