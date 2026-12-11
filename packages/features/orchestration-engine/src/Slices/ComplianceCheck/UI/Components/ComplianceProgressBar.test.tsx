import { render, screen, within } from "@testing-library/react";
import { Diff, words } from "@inmanta/web-console-core";
import { ComplianceProgressBar } from "./ComplianceProgressBar";

/**
 * A checked resource of a dry run with the given status.
 */
const resource = (index: number, status: Diff.Status): Diff.Resource => ({
  resource_id: `std::File[agent,path=/${index}]`,
  attributes: {},
  status,
});

/**
 * Gets the count of a segment of the bar, or null when it has no segment.
 */
const getSegmentCount = (id: string): string | null => {
  const bar = screen.getByLabelText(words("desiredState.complianceCheck.progress.title"));

  return within(bar).queryByLabelText(`LegendItem-${id}`)?.textContent ?? null;
};

describe("ComplianceProgressBar", () => {
  it("counts the unmodified resources as compliant, the changed ones as not, and the rest as pending", () => {
    render(
      <ComplianceProgressBar
        total={10}
        diff={[
          resource(1, "unmodified"),
          resource(2, "unmodified"),
          resource(3, "unmodified"),
          resource(4, "modified"),
          resource(5, "agent_down"),
        ]}
      />
    );

    expect(getSegmentCount("compliant")).toBe("3");
    expect(getSegmentCount("nonCompliant")).toBe("1");
    expect(getSegmentCount("pending")).toBe("6");
  });

  it("leaves out the segments without resources", () => {
    render(
      <ComplianceProgressBar
        total={2}
        diff={[resource(1, "unmodified"), resource(2, "unmodified")]}
      />
    );

    expect(getSegmentCount("compliant")).toBe("2");
    expect(getSegmentCount("nonCompliant")).toBeNull();
    expect(getSegmentCount("pending")).toBeNull();
  });

  it("shows a loading placeholder while the resources load", () => {
    render(<ComplianceProgressBar total={2} diff={undefined} />);

    expect(
      screen.getByText(words("desiredState.complianceCheck.progress.loading"))
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText(words("desiredState.complianceCheck.progress.title"))
    ).not.toBeInTheDocument();
  });
});
