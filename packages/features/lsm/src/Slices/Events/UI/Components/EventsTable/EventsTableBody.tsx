import React, { useMemo } from "react";
import { InstanceEvent, RouteKind } from "@inmanta/web-console-core";
import { useUrlStateWithExpansion } from "@inmanta/web-console-core/Common";
import { createEventsTablePresenter } from "./EventsTablePresenter";
import { EventsTableRow } from "./EventsTableRow";

interface Props {
  events: InstanceEvent[];
  route: RouteKind;
}

export const EventsTableBody: React.FC<Props> = ({ events, route }) => {
  const tablePresenter = useMemo(() => createEventsTablePresenter(), []);
  const [isExpanded, onExpansion] = useUrlStateWithExpansion({
    route,
  });

  const rows = tablePresenter.createRows(events);

  return (
    <>
      {rows.map((row, index) => (
        <EventsTableRow
          index={index}
          key={row.id}
          isExpanded={isExpanded(row.id)}
          onToggle={onExpansion(row.id)}
          numberOfColumns={tablePresenter.getNumberOfColumns()}
          row={row}
        />
      ))}
    </>
  );
};
