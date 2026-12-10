import React, { useMemo } from "react";
import { OnSort, Table, Th, Thead, Tr } from "@patternfly/react-table";
import { InstanceEvent, Sort, words } from "@inmanta/web-console-core";
import { useUrlStateWithExpansion } from "@inmanta/web-console-core/Common";
import { EventsTableRow } from "./EventsTableRow";
import { createEventsTablePresenter } from "./eventsTablePresenter";

interface Props {
  events: InstanceEvent[];
  sort: Sort.Type;
  setSort: (sort: Sort.Type) => void;
  "aria-label"?: string;
}

/**
 * The events of a service instance, sortable by date only.
 */
export const EventsTable: React.FC<Props> = ({ events, sort, setSort, ...props }) => {
  const tablePresenter = useMemo(() => createEventsTablePresenter(), []);
  const [isExpanded, onExpansion] = useUrlStateWithExpansion({ route: "Events" });

  const onSort: OnSort = (_event, _index, order) => {
    setSort({ name: sort.name, order });
  };

  const heads = tablePresenter.getColumnHeadDisplayNames().map((column, columnIndex) => {
    const sortParams =
      columnIndex == 1
        ? {
            sort: {
              sortBy: {
                index: 1,
                direction: sort.order,
              },
              onSort,
              columnIndex,
            },
          }
        : {};

    return (
      <Th key={column} {...sortParams}>
        {column}
      </Th>
    );
  });

  return (
    <Table aria-label={props["aria-label"]}>
      <Thead>
        <Tr>
          <Th aria-hidden screenReaderText={words("common.emptyColumnHeader")} />
          {heads}
        </Tr>
      </Thead>
      {tablePresenter.createRows(events).map((row, index) => (
        <EventsTableRow
          index={index}
          key={row.id}
          isExpanded={isExpanded(row.id)}
          onToggle={onExpansion(row.id)}
          numberOfColumns={tablePresenter.getNumberOfColumns()}
          row={row}
        />
      ))}
    </Table>
  );
};
