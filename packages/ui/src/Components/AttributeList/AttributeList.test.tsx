import { t_global_font_family_mono } from "@patternfly/react-tokens";
import { screen, within } from "@testing-library/react";
import { words } from "@inmanta/web-console-core";
import {
  classifiedAttributes,
  rawAttributes,
} from "@inmanta/web-console-test-utils/Data/attributeClassifier";
import { definePatternFlyToken } from "@inmanta/web-console-test-utils/Utils/definePatternFlyToken";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AttributeList } from "./AttributeList";

test("Given the AttributeList component When rendered with the monospace variant Then the font-family is correct", async () => {
  definePatternFlyToken(t_global_font_family_mono);
  renderWithProviders(<AttributeList attributes={classifiedAttributes} variant="monospace" />);

  const singleLineValue = await screen.findByText(rawAttributes["b"]);

  expect(singleLineValue).toHaveStyle({ fontFamily: t_global_font_family_mono.value });
});

test("Given an empty single-line value When rendered Then it shows an empty marker without a copy button", () => {
  renderWithProviders(
    <AttributeList attributes={[{ kind: "SingleLine", key: "empty", value: "" }]} />
  );

  const cell = screen.getByTestId("attribute-empty");

  expect(within(cell).getByText(words("attributes.emptyString")).tagName).toBe("EM");
  expect(within(cell).queryByRole("button")).not.toBeInTheDocument();
});
