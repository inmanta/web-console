import React, { act } from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { words } from "@inmanta/web-console-core";
import type { AttributeAnnotations, EntityAnnotations } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AnnotationsSection } from "./AnnotationsSection";
import { COLLAPSED_CODE_BLOCK_MAX_LENGTH, COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT } from "./types";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const { entityAnnotations, extras, general } = Service.FormTabs;
const [attribute] = Service.nestedEditable.attributes;

const setup = (
  annotations: AttributeAnnotations & Record<string, unknown>,
  serviceAnnotations?: EntityAnnotations
) =>
  renderWithProviders(
    <AnnotationsSection
      item={{
        kind: "Attribute",
        path: attribute.name,
        parentPath: "",
        isKeyAttribute: false,
        model: {
          ...attribute,
          type: "int",
          modifier: "rw+",
          validation_type: null,
          validation_parameters: null,
          attribute_annotations: annotations,
        },
      }}
      entityAnnotations={serviceAnnotations}
    />
  );

const openHelp = async (term: string) => {
  await userEvent.click(screen.getByRole("button", { name: term }));

  return screen.findByRole("dialog", { name: term });
};

describe("AnnotationsSection", () => {
  it("shows nothing without annotations", () => {
    setup({});

    expect(screen.queryByText(words("catalog.attributes.annotations"))).not.toBeInTheDocument();
  });

  it("shows every key and value in the order sent, with help only on the keys the web console uses", async () => {
    setup({ zone: "eu", web_tab: extras.key, inmanta_flags: { hidden: true } }, entityAnnotations);

    expect(
      screen.getByRole("heading", { level: 3, name: words("catalog.attributes.annotations") })
    ).toBeVisible();
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "zone",
      "web_tab",
      "inmanta_flags",
    ]);
    expect(screen.getByText('"eu"')).toBeVisible();
    expect(screen.getByText('{"hidden":true}')).toBeVisible();
    expect(screen.getByRole("button", { name: "web_tab" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "zone" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "inmanta_flags" })).not.toBeInTheDocument();

    await act(async () => {
      expect(await axe(document.body)).toHaveNoViolations();
    });
  });

  it("shows the label, icon and icon name of the form tab", () => {
    setup({ web_tab: extras.key }, entityAnnotations);

    expect(screen.getByText(`"${extras.key}"`)).toBeVisible();
    expect(screen.getByText(extras.label)).toBeVisible();
    expect(screen.getByTestId(`${extras.icon}`)).toBeVisible();
    expect(screen.getByText(`${extras.icon}`)).toBeVisible();
  });

  it.each`
    situation          | formTab
    ${"no icon"}       | ${general}
    ${"an empty icon"} | ${{ ...general, icon: "" }}
  `("says so when the form tab has $situation", ({ formTab }) => {
    setup({ web_tab: general.key }, { web_tabs: [formTab] });

    expect(screen.getByText(general.label)).toBeVisible();
    expect(screen.getByText(words("catalog.attributes.web_tab.noIcon"))).toBeVisible();
  });

  it("lists the units the form offers in the help of web_unit", async () => {
    setup({ web_presentation: "unit", web_unit: "MiB" });

    const help = await openHelp("web_unit");

    expect(within(help).getByText(words("catalog.attributes.unit.help.web_unit"))).toBeVisible();
    expect(
      within(help)
        .getAllByRole("listitem")
        .map((unit) => unit.textContent)
    ).toEqual(["MiB", "GiB", "TiB", "PiB"]);
  });

  it.each`
    situation                | value
    ${"many lines"}          | ${[...Array(COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT).fill("tag"), "last-word"]}
    ${"one very long line"}  | ${`${"x".repeat(COLLAPSED_CODE_BLOCK_MAX_LENGTH)} last-word`}
    ${"a long line in JSON"} | ${{ query: `${"x".repeat(COLLAPSED_CODE_BLOCK_MAX_LENGTH)} last-word` }}
  `("collapses a value with $situation", async ({ value }) => {
    // Both values are the same, so each toggle has to name its own key.
    setup({ tags: value, notes: value });

    expect(screen.queryByText(/last-word/)).not.toBeInTheDocument();

    await act(async () => {
      expect(await axe(document.body)).toHaveNoViolations();
    });

    await userEvent.click(
      screen.getByRole("button", { name: words("catalog.attributes.showMoreOf")("tags") })
    );

    expect(screen.getByText(/last-word/)).toBeVisible();

    await userEvent.click(
      screen.getByRole("button", { name: words("catalog.attributes.showLessOf")("tags") })
    );

    expect(screen.queryByText(/last-word/)).not.toBeInTheDocument();
  });
});
