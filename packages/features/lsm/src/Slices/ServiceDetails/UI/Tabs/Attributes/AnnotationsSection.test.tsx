import React, { act } from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { words } from "@inmanta/web-console-core";
import type { AttributeAnnotations, EntityAnnotations } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AnnotationsSection } from "./AnnotationsSection";
import {
  COLLAPSED_CODE_BLOCK_MAX_LENGTH,
  COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT,
  COLLAPSED_SUGGESTED_VALUES_MAX_COUNT,
} from "./types";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const { entityAnnotations, extras, general } = Service.FormTabs;
const [attribute, sourceAttribute] = Service.nestedEditable.attributes;

const setup = (
  annotations: AttributeAnnotations & Record<string, unknown>,
  serviceAnnotations?: EntityAnnotations
) => {
  const onSelect = vi.fn();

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
      service={{ ...Service.nestedEditable, entity_annotations: serviceAnnotations }}
      onSelect={onSelect}
    />
  );

  return { onSelect };
};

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

  it("shows literal suggestions as labels, and the stored values that differ in the help", async () => {
    const labeledSuggestion = { label: "1 Gbps", value: 1000 };

    setup({
      web_suggested_values: { type: "literal", values: ["auto", labeledSuggestion] },
    });

    const suggestedValues = screen.getByRole("list", {
      name: words("catalog.attributes.suggestedValues"),
    });

    expect(
      within(suggestedValues)
        .getAllByRole("listitem")
        .map((suggestedValue) => suggestedValue.textContent)
    ).toEqual(["auto", labeledSuggestion.label]);

    const help = await openHelp("web_suggested_values");

    expect(
      within(help).getByText(words("catalog.attributes.suggestedValues.storedValues.help"))
    ).toBeVisible();
    expect(
      within(help)
        .getAllByRole("listitem")
        .map((storedValue) => storedValue.textContent)
    ).toEqual([`${labeledSuggestion.label}: ${labeledSuggestion.value}`]);

    await act(async () => {
      expect(await axe(document.body)).toHaveNoViolations();
    });
  });

  it("collapses a long list of literal suggestions", async () => {
    const values = [...Array(COLLAPSED_SUGGESTED_VALUES_MAX_COUNT + 2).keys()].map(
      (position) => `value-${position}`
    );
    const lastValue = `value-${values.length - 1}`;

    setup({ web_suggested_values: { type: "literal", values } });

    expect(screen.queryByText(lastValue)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "2 more" }));

    expect(screen.getByText(lastValue)).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: words("showLess") }));

    expect(screen.queryByText(lastValue)).not.toBeInTheDocument();
  });

  it("shows a suggestion without values as sent", () => {
    setup({ web_suggested_values: { type: "literal", values: [] } });

    expect(screen.getByText('{"type":"literal","values":[]}')).toBeVisible();
  });

  it("shows a parameter as sent, and explains its placeholders with a link to the field", async () => {
    const { onSelect } = setup({
      web_suggested_values: {
        type: "parameters",
        parameter_name: `p_\${entity_type}_\${form.${sourceAttribute.name}}`,
      },
    });

    expect(
      screen.getByText(new RegExp(`p_\\$\\{entity_type\\}_\\$\\{form\\.${sourceAttribute.name}\\}`))
    ).toBeVisible();

    const help = await openHelp("web_suggested_values");

    expect(
      within(help).getByText(words("catalog.attributes.suggestedValues.help.parameters"))
    ).toBeVisible();
    expect(
      within(help)
        .getAllByRole("listitem")
        .map((placeholder) => placeholder.textContent)
    ).toEqual([
      `\${entity_type}: ${words("catalog.attributes.suggestedValues.placeholder.entity_type")}`,
      `\${form.${sourceAttribute.name}}: ${words("catalog.attributes.suggestedValues.placeholder.field")} ${sourceAttribute.name}`,
    ]);

    await act(async () => {
      expect(await axe(document.body)).toHaveNoViolations();
    });

    await userEvent.click(within(help).getByRole("button", { name: sourceAttribute.name }));

    expect(onSelect).toHaveBeenCalledWith(sourceAttribute.name);
  });

  it("shows no list of placeholders in the help of a suggestion without any", async () => {
    setup({ web_suggested_values: { type: "literal", values: ["auto"] } });

    const help = await openHelp("web_suggested_values");

    expect(
      within(help).getByText(words("catalog.attributes.suggestedValues.help.literal"))
    ).toBeVisible();
    expect(within(help).queryByRole("list")).not.toBeInTheDocument();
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
