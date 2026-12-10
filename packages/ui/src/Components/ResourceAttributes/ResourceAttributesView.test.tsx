import React from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttributeClassifier, useExpansion } from "@inmanta/web-console-core/Common";
import { referenceAttributes } from "@inmanta/web-console-test-utils/Data/References";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ResourceAttributesView } from "./ResourceAttributesView";

const classifier = new AttributeClassifier();

const View: React.FC = () => {
  const [isExpanded, onToggle] = useExpansion();

  return (
    <ResourceAttributesView
      attributes={referenceAttributes}
      classifier={classifier}
      isExpanded={isExpanded}
      onToggle={onToggle}
    />
  );
};

test("the JSON view shows the attributes verbatim, machinery included", async () => {
  renderWithProviders(<View />);

  await userEvent.click(screen.getByRole("button", { name: "JSON" }));

  const editor = screen.getByTestId("code-editor-content");

  expect(editor).toHaveTextContent("mutators");
  expect(editor).toHaveTextContent("references");
});

test("toggling back to Structured restores the structured view", async () => {
  renderWithProviders(<View />);

  await userEvent.click(screen.getByRole("button", { name: "JSON" }));
  await userEvent.click(screen.getByRole("button", { name: "Structured" }));

  // a structured-only element is back (the JSON view renders only the code editor)
  expect(screen.getByRole("button", { name: /future::std::ComplianceReport/ })).toBeInTheDocument();
});
