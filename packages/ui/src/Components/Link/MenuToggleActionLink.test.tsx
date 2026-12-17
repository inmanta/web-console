import React from "react";
import { MenuToggle } from "@patternfly/react-core";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { MenuToggleActionLink } from "./MenuToggleActionLink";

describe("MenuToggleActionLink", () => {
  test("GIVEN a split toggle THEN its action is one link, with its own tab stop before the toggle", async () => {
    renderWithProviders(
      <MenuToggle
        aria-label="More"
        splitButtonItems={[
          <MenuToggleActionLink key="add" pathname="/add" id="add-link">
            Add
          </MenuToggleActionLink>,
        ]}
      />,
      { initialEntries: ["/?env=aaa&page=2"] }
    );

    const link = screen.getByRole("link", { name: "Add" });

    expect(link).toHaveAttribute("href", "/add?env=aaa&page=2");
    expect(link).toHaveAttribute("id", "add-link");
    expect(link.querySelector("a, button")).toBeNull();

    await userEvent.tab();

    expect(link).toHaveFocus();

    await userEvent.tab();

    expect(screen.getByRole("button", { name: "More" })).toHaveFocus();
  });
});
