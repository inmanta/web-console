/**
 * Monaco can't run under happy-dom, so the editor itself is covered by the E2E tests. Only the
 * loading and the hook are tested here.
 */

import { act } from "react";
import "@testing-library/jest-dom";
import { fireEvent, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import {
  BooleanField,
  DictListField,
  EnumField,
  InstanceAttributeModel,
  NestedField,
  TextField,
  Textarea,
} from "@inmanta/web-console-core";
import * as Test from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { ServiceInstanceForm } from "./ServiceInstanceForm";
import type { Mock } from "vitest";

const setup = (
  fields: (TextField | BooleanField | NestedField | DictListField | EnumField | Textarea)[],
  func: undefined | Mock = undefined,
  isEdit = false,
  originalAttributes: InstanceAttributeModel | undefined = undefined,
  initialStates: string[] = []
) => {
  renderWithProviders(
    <ServiceInstanceForm
      fields={fields}
      onCancel={vi.fn()}
      onSubmit={func ?? (vi.fn() as Mock)}
      isEdit={isEdit}
      originalAttributes={originalAttributes}
      serviceName="service_entity"
      isDirty={false}
      setIsDirty={vi.fn()}
      initialStates={initialStates}
      submitError={null}
    />
  );
};

it("GIVEN the ServiceInstanceForm WHEN using the JSON Editor THEN View loads without errors", async () => {
  const server = setupTestServer(
    http.get("/lsm/v1/service_catalog/:id/schema", async ({ params }) => {
      expect(params.id).toEqual("service_entity");

      return HttpResponse.json({
        data: {
          $defs: {},
          additionalProperties: false,
          properties: {
            name: {
              maxLength: 12,
              minLength: 2,
              title: "Name",
              type: "string",
            },
          },
          required: ["name"],
          title: "service_entity",
          type: "object",
        },
      });
    })
  );

  server.listen();

  setup([Test.Field.text]);

  expect(
    screen.getByRole("generic", {
      name: `TextFieldInput-${Test.Field.text.name}`,
    })
  ).toBeVisible();

  const EditorToggle = screen.getByRole("button", { name: "JSON-Editor" });

  await act(async () => {
    fireEvent.click(EditorToggle);
  });

  expect(screen.getByTestId("code-editor")).toBeVisible();

  server.close();
});
