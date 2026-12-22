import React, { useMemo } from "react";
import { Table, Thead, Tr, Th, OnSort } from "@patternfly/react-table";
import {
  ServiceInstanceModelWithTargetStates,
  ServiceModel,
  Sort,
  resolveEntityAnnotations,
  words,
} from "@inmanta/web-console-core";
import { InstanceRow } from "./InstanceRow";
import { createInventoryTablePresenter, getIdColumnName } from "./Presenters";

interface Props {
  instances: ServiceInstanceModelWithTargetStates[];
  service: ServiceModel;
  sort: Sort.Type;
  setSort: (sort: Sort.Type) => void;
}

export const InventoryTable: React.FC<Props> = ({
  instances,
  service,
  sort,
  setSort,
  ...props
}) => {
  const tablePresenter = useMemo(
    () =>
      createInventoryTablePresenter(
        service.service_identity,
        service.service_identity_display_name
      ),
    [service]
  );
  const onSort: OnSort = (_event, index, order) => {
    setSort({
      name: tablePresenter.getColumnNameForIndex(index) as string,
      order,
    });
  };
  const getColumnWidth = (apiName: string) => {
    switch (apiName) {
      case tablePresenter.getIdColumnApiName():
        return 20;
      case "deployment_progress":
        return 30;
      default:
        return undefined;
    }
  };
  const serviceTitle = resolveEntityAnnotations(service).web_title;
  const activeSortIndex = tablePresenter.getIndexForColumnName(sort.name);
  const heads = tablePresenter.getColumnHeads().map((column, columnIndex) => {
    const sortParams = tablePresenter.getSortableColumnNames().includes(column.apiName)
      ? {
          sort: {
            sortBy: {
              index: activeSortIndex,
              direction: sort.order,
            },
            onSort,
            columnIndex,
          },
        }
      : {};

    return (
      <Th width={getColumnWidth(column.apiName)} key={column.displayName} {...sortParams}>
        {column.displayName}
      </Th>
    );
  });

  return (
    <Table {...props} isStickyHeader>
      <Thead>
        <Tr>
          {heads}
          <Th screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      {tablePresenter.createRows(instances, service).map((row) => (
        <InstanceRow
          key={row.id.full}
          row={row}
          shouldUseServiceIdentity={tablePresenter.shouldUseServiceIdentity()}
          idDataLabel={getIdColumnName(
            service.service_identity,
            service.service_identity_display_name
          )}
          service={service}
          serviceTitle={serviceTitle}
        />
      ))}
    </Table>
  );
};
