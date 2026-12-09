import { ButtonVariant } from "@patternfly/react-core";
import { render, screen } from "@testing-library/react";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { Link } from "./Link";

describe("Link", () => {
  test("GIVEN a button variant with an id, icon and aria-label THEN the link carries them", () => {
    render(
      <TestMemoryRouter>
        <Link
          pathname="/status"
          buttonVariant={ButtonVariant.plain}
          id="status-link"
          aria-label="Status"
          icon={<svg data-testid="icon" />}
        />
      </TestMemoryRouter>
    );

    const link = screen.getByRole("link", { name: "Status" });

    expect(link).toHaveAttribute("id", "status-link");
    expect(link).toHaveAttribute("href", "/status?env=aaa");
    expect(link).toContainElement(screen.getByTestId("icon"));
  });

  test("GIVEN a button variant and isDisabled THEN shows a disabled button instead of a link", () => {
    render(
      <TestMemoryRouter>
        <Link pathname="/diagnose" buttonVariant={ButtonVariant.secondary} isDisabled>
          Diagnose
        </Link>
      </TestMemoryRouter>
    );

    expect(screen.getByRole("button", { name: "Diagnose" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
