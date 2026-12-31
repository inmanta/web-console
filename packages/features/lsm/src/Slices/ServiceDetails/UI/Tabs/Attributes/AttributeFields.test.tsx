import React, { act } from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { words } from "@inmanta/web-console-core";
import type { AttributeModel } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AttributeFields } from "./AttributeFields";
import { formatArity, formatArityInWords } from "./helpers";
import type { AttributeListItem } from "./types";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const [attribute] = Service.nestedEditable.attributes;
const [embeddedEntity] = Service.nestedEditable.embedded_entities;
const [relation] = Service.nestedEditable.inter_service_relations;

const embeddedEntityItem: AttributeListItem = {
  kind: "EmbeddedEntity",
  path: embeddedEntity.name,
  parentPath: "",
  model: embeddedEntity,
};

const setup = (item: AttributeListItem, isStrictModifierEnforcement = false) => {
  const onSelect = vi.fn();

  renderWithProviders(
    <AttributeFields
      item={item}
      isStrictModifierEnforcement={isStrictModifierEnforcement}
      onSelect={onSelect}
      onOpenRelatedService={vi.fn()}
    />
  );

  return { onSelect };
};

const setupAttribute = (model: AttributeModel) =>
  setup({ kind: "Attribute", path: model.name, parentPath: "", model, isKeyAttribute: false });

const getTerms = () => screen.getAllByRole("term").map((term) => term.textContent);

/** The value next to a term. */
const getDescription = (term: string) =>
  screen.getAllByRole("definition")[getTerms().indexOf(term)];

const openHelp = async (term: string) => {
  await userEvent.click(screen.getByRole("button", { name: term }));

  return screen.findByRole("dialog", { name: term });
};

describe("AttributeFields", () => {
  describe("default value", () => {
    it.each`
      default_value         | shownValue
      ${"local"}            | ${'"local"'}
      ${""}                 | ${'""'}
      ${0}                  | ${"0"}
      ${false}              | ${"false"}
      ${null}               | ${"null"}
      ${["1.1.1.1"]}        | ${'["1.1.1.1"]'}
      ${{ mtu: 1500 }}      | ${'{"mtu":1500}'}
      ${"# Title\n\nText."} | ${"# Title\n\nText."}
    `("shows $shownValue", ({ default_value, shownValue }) => {
      setupAttribute({ ...attribute, default_value, default_value_set: true });

      expect(getDescription(words("catalog.attributes.defaultValue")).textContent).toEqual(
        shownValue
      );
    });

    it("shows the default value of a unit attribute in a readable unit, with the raw number in a tooltip", async () => {
      setupAttribute({
        ...attribute,
        type: "int",
        default_value: 2147483648,
        default_value_set: true,
        attribute_annotations: { web_presentation: "unit", web_unit: "B" },
      });

      await userEvent.hover(screen.getByText("2 GiB"));

      expect(await screen.findByRole("tooltip")).toHaveTextContent("2147483648 B");
    });

    it("shows the default value of an attribute with an unknown unit as sent", () => {
      setupAttribute({
        ...attribute,
        type: "int",
        default_value: 100,
        default_value_set: true,
        attribute_annotations: { web_presentation: "unit", web_unit: "parsecs" },
      });

      expect(getDescription(words("catalog.attributes.defaultValue")).textContent).toEqual("100");
    });

    it.each`
      situation                             | default_value | shownValue
      ${"a labeled suggestion"}             | ${"1000"}     | ${'"1000" 1 Gbps'}
      ${"a labeled suggestion as a number"} | ${1000}       | ${"1000 1 Gbps"}
      ${"suggested first without a label"}  | ${"auto"}     | ${'"auto"'}
      ${"a suggestion without a label"}     | ${"5000"}     | ${'"5000"'}
      ${"no suggestion"}                    | ${"5"}        | ${'"5"'}
      ${"a list with a suggested value"}    | ${["1000"]}   | ${'["1000"]'}
    `("shows a default value that is $situation", ({ default_value, shownValue }) => {
      setupAttribute({
        ...attribute,
        default_value,
        default_value_set: true,
        attribute_annotations: {
          web_suggested_values: {
            type: "literal",
            values: [
              "auto",
              { label: "Automatic", value: "auto" },
              { label: "1 Gbps", value: 1000 },
              5000,
            ],
          },
        },
      });

      expect(getDescription(words("catalog.attributes.defaultValue")).textContent).toEqual(
        shownValue
      );
    });

    it("is left out when the model sets none", () => {
      setupAttribute({ ...attribute, default_value: null, default_value_set: false });

      expect(getTerms()).toEqual([words("type"), words("catalog.attributes.modifier")]);
    });
  });

  describe("validation", () => {
    it.each<["enum" | "enum?" | "enum[]" | "enum[]?", string]>([
      ["enum", "One of on, off"],
      ["enum?", "enum?: One of on, off"],
      ["enum[]", "Any of on, off"],
      ["enum[]?", "enum[]?: Any of on, off"],
    ])("shows the options of %s as '%s', with help", async (validation_type, shownOptions) => {
      setupAttribute({
        ...attribute,
        validation_type,
        validation_parameters: { names: { on: "on", off: "off" }, value: "status" },
      });

      expect(getDescription(words("catalog.attributes.validation")).textContent).toEqual(
        shownOptions
      );

      const help = await openHelp(words("catalog.attributes.validation"));

      expect(within(help).getByText(words("catalog.attributes.validation.help"))).toBeVisible();
    });

    it.each`
      validation_type             | validation_parameters                  | shownParameters
      ${"pydantic.conint[]"}      | ${{ ge: 0, lt: 4096 }}                 | ${["ge: 0", "lt: 4096"]}
      ${"pydantic.constr"}        | ${{ regex: "^[a-z]+$", strict: true }} | ${["regex: ^[a-z]+$", "strict: true"]}
      ${"ipaddress.IPv4Address?"} | ${null}                                | ${[]}
    `(
      "shows $validation_type with parameters $shownParameters as sent",
      ({ validation_type, validation_parameters, shownParameters }) => {
        setupAttribute({ ...attribute, validation_type, validation_parameters });

        expect(
          within(getDescription(words("catalog.attributes.validation")))
            .getAllByRole("code")
            .map((code) => code.textContent)
        ).toEqual([validation_type, ...shownParameters]);
      }
    );

    it("explains the validation type", async () => {
      setupAttribute({
        ...attribute,
        validation_type: "pydantic.conint?",
        validation_parameters: { ge: 0 },
      });

      const help = await openHelp(words("catalog.attributes.validation"));

      expect(within(help).getByText(words("catalog.attributes.validation.help"))).toBeVisible();
    });
  });

  describe("modifier help", () => {
    it("explains every modifier", async () => {
      setupAttribute(attribute);

      const help = await openHelp(words("catalog.attributes.modifier"));

      expect(
        within(help)
          .getAllByRole("listitem")
          .map((entry) => entry.textContent)
      ).toEqual([
        `r: ${words("catalog.attributes.modifier.help.r")}`,
        `rw: ${words("catalog.attributes.modifier.help.rw")}`,
        `rw+: ${words("catalog.attributes.modifier.help.rw+")}`,
      ]);
      expect(within(help).queryByText(/strict_modifier_enforcement/)).not.toBeInTheDocument();

      await act(async () => {
        expect(await axe(document.body)).toHaveNoViolations();
      });
    });

    it.each([true, false])(
      "says whether the orchestrator enforces it in an embedded entity (%s)",
      async (isStrictModifierEnforcement) => {
        const [nestedAttribute] = embeddedEntity.attributes;

        setup(
          {
            kind: "Attribute",
            path: `${embeddedEntity.name}.${nestedAttribute.name}`,
            parentPath: embeddedEntity.name,
            model: nestedAttribute,
            isKeyAttribute: false,
          },
          isStrictModifierEnforcement
        );

        const help = await openHelp(words("catalog.attributes.modifier"));

        expect(
          within(help).getByText(
            words("catalog.attributes.modifier.help.embeddedEntity")(isStrictModifierEnforcement)
          )
        ).toBeVisible();
      }
    );
  });

  it("shows an embedded entity's type, arity and modifier", () => {
    setup(embeddedEntityItem);

    expect(getTerms()).toEqual([
      words("type"),
      words("catalog.attributes.arity"),
      words("catalog.attributes.modifier"),
    ]);
    expect(getDescription(words("type"))).toHaveTextContent(`${embeddedEntity.type}`);
    // formatArity and formatArityInWords have their own test on fixed values.
    expect(getDescription(words("catalog.attributes.arity"))).toHaveTextContent(
      formatArity(embeddedEntity)
    );
  });

  it.each`
    parentPath   | isInEmbeddedEntity | level
    ${""}        | ${false}           | ${"the service itself"}
    ${"circuit"} | ${true}            | ${"an embedded entity"}
  `("explains the arity of an entity in $level", async ({ parentPath, isInEmbeddedEntity }) => {
    setup({ ...embeddedEntityItem, parentPath });

    const help = await openHelp(words("catalog.attributes.arity"));

    expect(
      within(help).getByText(
        words("catalog.attributes.arity.help")(
          formatArity(embeddedEntity),
          formatArityInWords(embeddedEntity),
          isInEmbeddedEntity
        )
      )
    ).toBeVisible();
  });

  it("links an embedded entity's key attributes to them in the list", async () => {
    const keyAttributes = embeddedEntity.attributes.slice(0, 2).map(({ name }) => name);
    const { onSelect } = setup({
      ...embeddedEntityItem,
      model: { ...embeddedEntity, key_attributes: keyAttributes },
    });

    expect(getDescription(words("catalog.attributes.keyAttributes")).textContent).toEqual(
      keyAttributes.join(", ")
    );

    await userEvent.click(screen.getByRole("button", { name: keyAttributes[1] }));

    expect(onSelect).toHaveBeenCalledWith(`${embeddedEntity.name}.${keyAttributes[1]}`);
  });

  it("shows an inter-service relation's arity next to its related service", () => {
    setup({ kind: "InterServiceRelation", path: relation.name, parentPath: "", model: relation });

    expect(getTerms()).toEqual([
      words("catalog.attributes.relatedService"),
      words("catalog.attributes.arity"),
      words("catalog.attributes.modifier"),
    ]);
    expect(getDescription(words("catalog.attributes.arity"))).toHaveTextContent(
      formatArity(relation)
    );
  });
});
