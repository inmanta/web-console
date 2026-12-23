import React, { act } from "react";
import { useLocation } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { getFeatureRoutes, words } from "@inmanta/web-console-core";
import type { ServiceModel } from "@inmanta/web-console-core";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AttributesTab } from "./AttributesTab";
import {
  COLLAPSED_CODE_BLOCK_MAX_LENGTH,
  SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY,
} from "./types";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const service = Service.nestedEditable;
const [embeddedEntity] = service.embedded_entities;
const [nestedEmbeddedEntity] = embeddedEntity.embedded_entities;
const [nestedAttribute] = nestedEmbeddedEntity.attributes;
const [relation] = service.inter_service_relations;
const getNamesAToZ = (fields: { name: string }[]): string[] =>
  fields.map(({ name }) => name).sort((nameA, nameB) => nameA.localeCompare(nameB));

const sortedTopLevelNames = getNamesAToZ([
  ...service.attributes,
  ...service.embedded_entities,
  ...service.inter_service_relations,
]);
const sortedEmbeddedEntityNames = getNamesAToZ([
  ...embeddedEntity.attributes,
  ...embeddedEntity.embedded_entities,
]);

const routes = getFeatureRoutes([lsmFeature]);

const Location: React.FC = () => {
  const { pathname, search } = useLocation();

  return <p data-testid="location">{pathname + search}</p>;
};

const setup = (serviceModel: ServiceModel = service, selectedPath?: string) =>
  renderWithProviders(
    <>
      <AttributesTab service={serviceModel} />
      <Location />
    </>,
    {
      routes,
      initialEntries: [
        selectedPath
          ? `/?env=aaa&state.ServiceDetails.${SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY}=${selectedPath}`
          : "/?env=aaa",
      ],
    }
  );

const expectNoAxeViolations = async () => {
  await act(async () => {
    expect(await axe(document.body)).toHaveNoViolations();
  });
};

const getList = () => screen.getByRole("grid", { name: words("attributes") });

const getListedNames = () =>
  within(getList())
    .getAllByRole("row")
    .filter((row) => row.getAttribute("aria-selected") !== null)
    .map((row) => within(row).getAllByRole("cell")[0].textContent);

const getRow = (name: string) =>
  within(getList()).getByRole("row", { name: new RegExp(`^${name} `) });

const getPanelTitle = () => screen.getByRole("heading", { level: 2 });

const getBreadcrumb = () =>
  screen.getByRole("navigation", { name: words("catalog.attributes.path") });

describe("AttributesTab", () => {
  it("shows the first item of the top level in the panel", async () => {
    setup();

    expect(getRow(sortedTopLevelNames[0])).toHaveAttribute("aria-selected", "true");
    expect(getPanelTitle()).toHaveTextContent(sortedTopLevelNames[0]);
    expect(within(getBreadcrumb()).getByText(service.name)).toBeVisible();

    await expectNoAxeViolations();
  });

  it("shows an attribute's description, type, modifier and default value", async () => {
    const [attribute] = service.attributes;

    setup();

    await userEvent.click(getRow(attribute.name));

    expect(getPanelTitle()).toHaveTextContent(attribute.name);
    expect(screen.getByText(`${attribute.description}`)).toBeVisible();
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      words("type"),
      words("catalog.attributes.modifier"),
      words("catalog.attributes.defaultValue"),
    ]);
    expect(screen.getAllByRole("definition").map((definition) => definition.textContent)).toEqual([
      attribute.type,
      attribute.modifier,
      JSON.stringify(attribute.default_value),
    ]);
  });

  it("opens a key attribute of an embedded entity in the list", async () => {
    const [keyAttribute] = embeddedEntity.attributes;

    setup(
      {
        ...service,
        embedded_entities: [{ ...embeddedEntity, key_attributes: [keyAttribute.name] }],
      },
      embeddedEntity.name
    );

    await userEvent.click(screen.getByRole("button", { name: keyAttribute.name }));

    expect(getListedNames()).toEqual(sortedEmbeddedEntityNames);
    expect(getRow(keyAttribute.name)).toHaveAttribute("aria-selected", "true");
    expect(getPanelTitle()).toHaveTextContent(keyAttribute.name);
  });

  it("says so when an item has no description in the model", () => {
    setup(service, relation.name);

    expect(screen.getByText(words("catalog.attributes.description.empty"))).toBeVisible();
  });

  it("opens an embedded entity in the list and goes back with the back row", async () => {
    setup();

    await userEvent.click(getRow(embeddedEntity.name));

    expect(getListedNames()).toEqual(sortedEmbeddedEntityNames);
    expect(getPanelTitle()).toHaveTextContent(embeddedEntity.name);
    expect(within(getBreadcrumb()).getByText(embeddedEntity.name)).toBeVisible();

    const backRow = screen.getByRole("row", {
      name: words("catalog.attributes.backTo")(service.name),
    });

    expect(backRow).toHaveFocus();

    await expectNoAxeViolations();

    await userEvent.click(backRow);

    expect(getListedNames()).toEqual(sortedTopLevelNames);
    expect(getRow(embeddedEntity.name)).toHaveAttribute("aria-selected", "true");
    expect(getRow(embeddedEntity.name)).toHaveFocus();
  });

  it("goes back to the service with the breadcrumb from a nested embedded entity", async () => {
    setup(service, `${embeddedEntity.name}.${nestedEmbeddedEntity.name}.${nestedAttribute.name}`);

    expect(getListedNames()).toEqual(getNamesAToZ(nestedEmbeddedEntity.attributes));
    expect(getPanelTitle()).toHaveTextContent(nestedAttribute.name);

    await userEvent.click(within(getBreadcrumb()).getByRole("button", { name: service.name }));

    expect(getListedNames()).toEqual(sortedTopLevelNames);
    expect(getRow(embeddedEntity.name)).toHaveAttribute("aria-selected", "true");
  });

  it("moves through the list with the arrow keys", async () => {
    setup();

    const nameBelowEntity =
      sortedTopLevelNames[sortedTopLevelNames.indexOf(embeddedEntity.name) + 1];

    await userEvent.click(getRow(nameBelowEntity));

    expect(getRow(nameBelowEntity)).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");

    expect(getPanelTitle()).toHaveTextContent(embeddedEntity.name);
    expect(getRow(embeddedEntity.name)).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");

    expect(getListedNames()).toEqual(sortedEmbeddedEntityNames);

    await userEvent.keyboard("{ArrowDown}");

    expect(getPanelTitle()).toHaveTextContent(sortedEmbeddedEntityNames[0]);
    expect(getRow(sortedEmbeddedEntityNames[0])).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(getRow(sortedEmbeddedEntityNames[1])).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");

    expect(getListedNames()).toEqual(sortedTopLevelNames);
    expect(getRow(embeddedEntity.name)).toHaveFocus();
  });

  it.each(["Alt", "Control", "Meta"])(
    "leaves the arrow keys to the browser while %s is pressed",
    async (modifierKey) => {
      setup();

      await userEvent.click(getRow(embeddedEntity.name));

      expect(getListedNames()).toEqual(sortedEmbeddedEntityNames);

      await userEvent.keyboard(`{${modifierKey}>}{ArrowLeft}{ArrowDown}{/${modifierKey}}`);

      expect(getListedNames()).toEqual(sortedEmbeddedEntityNames);
      expect(getPanelTitle()).toHaveTextContent(embeddedEntity.name);

      await userEvent.keyboard("{ArrowLeft}");

      expect(getListedNames()).toEqual(sortedTopLevelNames);
    }
  );

  it("has one tab stop in the list", async () => {
    const [attribute] = service.attributes;

    setup();

    await userEvent.click(getRow(attribute.name));

    expect(getRow(attribute.name)).toHaveFocus();

    await userEvent.tab();

    // The handle that resizes the panel comes right after the list.
    expect(screen.getByRole("separator", { name: "Resize" })).toHaveFocus();
  });

  it("shows the first item when the URL has an attribute the service doesn't have", () => {
    setup(service, "unknown_attribute");

    expect(getListedNames()).toEqual(sortedTopLevelNames);
    expect(getRow(sortedTopLevelNames[0])).toHaveAttribute("aria-selected", "true");
    expect(getPanelTitle()).toHaveTextContent(sortedTopLevelNames[0]);
  });

  it("steps through the list with Previous and Next", async () => {
    setup();

    expect(screen.getByRole("button", { name: words("previous") })).toHaveAttribute(
      "aria-disabled",
      "true"
    );

    await userEvent.click(screen.getByRole("button", { name: words("next") }));

    expect(getPanelTitle()).toHaveTextContent(sortedTopLevelNames[1]);

    await userEvent.click(screen.getByRole("button", { name: words("previous") }));

    expect(getPanelTitle()).toHaveTextContent(sortedTopLevelNames[0]);
  });

  it("collapses an expanded value again when another item is selected", async () => {
    const [attribute] = service.attributes;
    const longText = `${"x".repeat(COLLAPSED_CODE_BLOCK_MAX_LENGTH)} last-word`;
    const longAttribute = { ...attribute, default_value: longText, default_value_set: true };
    const defaultValueTerm = words("catalog.attributes.defaultValue");

    setup({
      ...service,
      attributes: [
        { ...longAttribute, name: "first" },
        { ...longAttribute, name: "second" },
      ],
      embedded_entities: [],
      inter_service_relations: [],
    });

    await userEvent.click(
      screen.getByRole("button", { name: words("catalog.attributes.showMoreOf")(defaultValueTerm) })
    );

    expect(screen.getByText(/last-word/)).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: words("next") }));

    expect(getPanelTitle()).toHaveTextContent("second");
    expect(
      screen.getByRole("button", { name: words("catalog.attributes.showMoreOf")(defaultValueTerm) })
    ).toBeVisible();
    expect(screen.queryByText(/last-word/)).not.toBeInTheDocument();
  });

  it("scrolls the selected row into view, for a link and for Next", async () => {
    const scrollIntoView = vi
      .spyOn(HTMLElement.prototype, "scrollIntoView")
      .mockImplementation(() => {});
    const [attributeName] = getNamesAToZ(service.attributes);
    const nameBelowAttribute = sortedTopLevelNames[sortedTopLevelNames.indexOf(attributeName) + 1];

    setup(service, attributeName);

    await waitFor(() => expect(scrollIntoView.mock.contexts).toEqual([getRow(attributeName)]));

    await userEvent.click(screen.getByRole("button", { name: words("next") }));

    await waitFor(() =>
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(getRow(nameBelowAttribute))
    );

    scrollIntoView.mockRestore();
  });

  it("links an inter-service relation to its related service", async () => {
    setup(service, relation.name);

    expect(getPanelTitle()).toHaveTextContent(relation.name);

    await userEvent.click(screen.getByRole("button", { name: relation.entity_type }));

    const relatedServiceUrl = PrimaryRouteManager("", routes).getUrl("ServiceDetails", {
      service: relation.entity_type,
    });

    expect(screen.getByTestId("location")).toHaveTextContent(
      `${relatedServiceUrl}?env=${service.environment}`
    );
  });

  it("shows an empty view for a service without attributes", () => {
    setup({ ...service, attributes: [], embedded_entities: [], inter_service_relations: [] });

    expect(screen.getByText(words("catalog.attributes.empty"))).toBeVisible();
  });
});
