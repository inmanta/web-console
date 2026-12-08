import React from "react";
import {
  ServiceModel,
  ServiceInstanceModelWithTargetStates,
  Sort,
} from "@inmanta/web-console-core";
import { InventoryTable } from "./InventoryTable";
import { createInventoryTablePresenter } from "./Presenters";

interface Props {
  instances: ServiceInstanceModelWithTargetStates[];
  service: ServiceModel;
  sort: Sort.Type;
  setSort: (sort: Sort.Type) => void;
}

export const TableProvider: React.FC<Props> = ({ instances, service, sort, setSort, ...props }) => {
  const tablePresenter = createInventoryTablePresenter(
    service.service_identity,
    service.service_identity_display_name
  );
  const rows = tablePresenter.createRows(instances, service);

  return (
    <InventoryTable
      {...props}
      rows={rows}
      service={service}
      tablePresenter={tablePresenter}
      sort={sort}
      setSort={setSort}
    />
  );
};
