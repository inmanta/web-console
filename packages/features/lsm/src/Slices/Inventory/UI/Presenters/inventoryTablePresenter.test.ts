import { words } from "@inmanta/web-console-core";
import { Service, ServiceInstance } from "@inmanta/web-console-test-utils";
import { createInventoryTablePresenter, getIdColumnName } from "./inventoryTablePresenter";

test("createRows shortens each instance id to a 4 character short id", () => {
  const rows = createInventoryTablePresenter().createRows([ServiceInstance.a], Service.a);

  expect(rows[0].id.short.length).toBe(4);
});

describe("with a service identity", () => {
  const presenter = createInventoryTablePresenter("service_id", "Service ID");

  test("uses the identity as the first column and makes it sortable", () => {
    expect(presenter.shouldUseServiceIdentity()).toBe(true);
    expect(presenter.getIdColumnApiName()).toBe("service_id");
    expect(presenter.getColumnHeads()[0].displayName).toBe("Service ID");
    expect(presenter.getColumnHeads()[0].apiName).toBe("service_id");
    expect(presenter.getSortableColumnNames()).toContain("service_id");
  });
});

describe("without a service identity", () => {
  const presenter = createInventoryTablePresenter();

  test("falls back to the default id column and no identity sorting", () => {
    expect(presenter.shouldUseServiceIdentity()).toBe(false);
    expect(presenter.getIdColumnApiName()).toBe("id");
    expect(presenter.getSortableColumnNames()).not.toContain("service_id");
  });
});

test("createRows passes the on_delete transfer's web_confirm to the row", () => {
  const deleteTransfer = Service.a.lifecycle.transfers.find(({ on_delete }) => on_delete)!;
  const service = {
    ...Service.a,
    lifecycle: {
      ...Service.a.lifecycle,
      transfers: [{ ...deleteTransfer, annotations: { web_confirm: "Really delete?" } }],
    },
  };
  const instance = { ...ServiceInstance.a, state: deleteTransfer.source };

  const [row] = createInventoryTablePresenter().createRows([instance], service);

  expect(row.deleteDisabled).toBe(false);
  expect(row.deleteWebConfirm).toBe("Really delete?");
});

test.each`
  serviceIdentity | displayName     | expected
  ${"service_id"} | ${"Service ID"} | ${"Service ID"}
  ${"service_id"} | ${null}         | ${"Service_id"}
  ${undefined}    | ${undefined}    | ${words("id")}
`(
  "getIdColumnName($serviceIdentity, $displayName) returns $expected",
  ({ serviceIdentity, displayName, expected }) => {
    expect(getIdColumnName(serviceIdentity, displayName)).toBe(expected);
  }
);
