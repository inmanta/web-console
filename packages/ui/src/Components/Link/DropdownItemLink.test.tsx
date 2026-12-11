import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { Dropdown, DropdownList, MenuToggle } from "@patternfly/react-core";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { DropdownItemLink } from "./DropdownItemLink";

const Location: React.FC = () => {
  const { pathname, search, key } = useLocation();
  const [locations, setLocations] = useState(0);

  useEffect(() => {
    setLocations((count) => count + 1);
  }, [key]);

  return (
    <p data-testid="location" data-locations={locations}>
      {pathname + search}
    </p>
  );
};

const Menu: React.FC<{ isDisabled?: boolean }> = ({ isDisabled }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Dropdown
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        toggle={(ref) => (
          <MenuToggle ref={ref} onClick={() => setIsOpen(!isOpen)}>
            Actions
          </MenuToggle>
        )}
      >
        <DropdownList>
          <DropdownItemLink pathname="/status">Status</DropdownItemLink>
          <DropdownItemLink pathname="/settings" isDisabled={isDisabled}>
            Settings
          </DropdownItemLink>
          <DropdownItemLink pathname="/docs" target="_blank">
            Docs
          </DropdownItemLink>
        </DropdownList>
      </Dropdown>
      <Location />
    </>
  );
};

describe("DropdownItemLink", () => {
  test("GIVEN an open menu THEN each item is a link that keeps the current search", async () => {
    renderWithProviders(<Menu />);

    await userEvent.click(screen.getByRole("button", { name: "Actions" }));

    const status = screen.getByRole("menuitem", { name: "Status" });

    expect(status.tagName).toBe("A");
    expect(status).toHaveAttribute("href", "/status?env=aaa");
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveAttribute(
      "href",
      "/settings?env=aaa"
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  test("GIVEN an open menu WHEN using the arrow keys and Enter THEN focuses the items and navigates", async () => {
    renderWithProviders(<Menu />);

    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.keyboard("{ArrowDown}");

    expect(screen.getByRole("menuitem", { name: "Status" })).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    expect(screen.getByTestId("location")).toHaveTextContent("/settings?env=aaa");
    // The initial location and the one Enter navigated to, once.
    expect(screen.getByTestId("location")).toHaveAttribute("data-locations", "2");
  });

  test("GIVEN an open menu WHEN ctrl-clicking an item THEN leaves it to the browser", async () => {
    const user = userEvent.setup();

    renderWithProviders(<Menu />);

    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.keyboard("{Control>}");
    await user.click(screen.getByRole("menuitem", { name: "Status" }));
    await user.keyboard("{/Control}");

    expect(screen.getByTestId("location")).toHaveAttribute("data-locations", "1");
  });

  test("GIVEN target _blank WHEN clicking the item THEN leaves it to the browser", async () => {
    renderWithProviders(<Menu />);

    await userEvent.click(screen.getByRole("button", { name: "Actions" }));

    const docs = screen.getByRole("menuitem", { name: "Docs" });

    expect(docs).toHaveAttribute("target", "_blank");

    // Keeps jsdom from loading the page that the browser would open in a new tab.
    const preventDefault = (event: MouseEvent) => event.preventDefault();

    document.addEventListener("click", preventDefault);
    await userEvent.click(docs);
    document.removeEventListener("click", preventDefault);

    expect(screen.getByTestId("location")).toHaveAttribute("data-locations", "1");
  });

  test("GIVEN isDisabled THEN shows a disabled item without a link", async () => {
    renderWithProviders(<Menu isDisabled />);

    await userEvent.click(screen.getByRole("button", { name: "Actions" }));

    const settings = screen.getByRole("menuitem", { name: "Settings" });

    expect(settings).toBeDisabled();
    expect(settings).not.toHaveAttribute("href");
  });
});
