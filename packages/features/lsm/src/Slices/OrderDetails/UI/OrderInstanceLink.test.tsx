import React from "react";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ServiceOrderItem } from "@inmanta/web-console-core/Domain/ServiceOrderModel";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { OrderInstanceLink } from "./OrderInstanceLink";

const baseRow: ServiceOrderItem = {
  instance_id: "3fa85f64-5717-4562-b3fc-2c963f66afa",
  service_entity: "basic-service",
  config: {},
  action: "create",
  status: {
    state: "completed",
    failure_type: null,
    reason: null,
    direct_dependencies: {},
    validation_compile_id: null,
    instance_state_label: null,
    service_identity_attribute_value: null,
    service_identity_display_name: null,
  },
};

function setup(row: ServiceOrderItem) {
  return (
    <TestMemoryRouter>
      <MockedDependencyProvider features={[lsmFeature]}>
        <OrderInstanceLink row={row} />
      </MockedDependencyProvider>
    </TestMemoryRouter>
  );
}

test("GIVEN OrderInstanceLink WHEN no service identity is set THEN the raw instance_id is shown as a link", () => {
  render(setup(baseRow));

  const link = screen.getByRole("link", { name: baseRow.instance_id });

  expect(link).toBeVisible();
  expect(link.getAttribute("href")).toMatch(
    new RegExp(`/${baseRow.service_entity}/.*${baseRow.instance_id}.*\\?env=aaa$`)
  );
});

test("GIVEN OrderInstanceLink WHEN only service_identity_display_name is set THEN the raw instance_id is shown, not the display name (regression)", () => {
  const row: ServiceOrderItem = {
    ...baseRow,
    status: { ...baseRow.status, service_identity_display_name: "Parent 1" },
  };

  render(setup(row));

  expect(screen.getByRole("link", { name: row.instance_id })).toBeVisible();
  expect(screen.queryByText("Parent 1")).not.toBeInTheDocument();
});

test("GIVEN OrderInstanceLink WHEN only service_identity_attribute_value is set THEN it is shown instead of the raw instance_id", () => {
  const row: ServiceOrderItem = {
    ...baseRow,
    status: { ...baseRow.status, service_identity_attribute_value: "attribute-value" },
  };

  render(setup(row));

  expect(screen.getByRole("link", { name: "attribute-value" })).toBeVisible();
});

test("GIVEN OrderInstanceLink WHEN both service_identity_display_name and service_identity_attribute_value are set THEN the attribute value is used, not the display name", () => {
  const row: ServiceOrderItem = {
    ...baseRow,
    status: {
      ...baseRow.status,
      service_identity_display_name: "Display Name",
      service_identity_attribute_value: "attribute-value",
    },
  };

  render(setup(row));

  expect(screen.getByRole("link", { name: "attribute-value" })).toBeVisible();
  expect(screen.queryByText("Display Name")).not.toBeInTheDocument();
});

test("GIVEN OrderInstanceLink WHEN a create order item failed before the instance was created THEN the attribute value is shown as plain text with a warning icon, not a link", () => {
  const row: ServiceOrderItem = {
    ...baseRow,
    action: "create",
    status: {
      ...baseRow.status,
      failure_type: "INVALID_ORDER_ITEM",
      service_identity_attribute_value: "attribute-value",
    },
  };

  render(setup(row));

  expect(screen.queryByRole("link", { name: "attribute-value" })).not.toBeInTheDocument();
  expect(screen.getByText("attribute-value")).toBeVisible();
});

test("GIVEN OrderInstanceLink WHEN an attribute value is set THEN copy to clipboard offers both the attribute value and the raw instance_id", async () => {
  const row: ServiceOrderItem = {
    ...baseRow,
    status: { ...baseRow.status, service_identity_attribute_value: "attribute-value" },
  };

  render(setup(row));

  await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));

  expect(await screen.findByRole("menuitem", { name: "attribute-value" })).toBeVisible();
  expect(await screen.findByRole("menuitem", { name: row.instance_id })).toBeVisible();
});
