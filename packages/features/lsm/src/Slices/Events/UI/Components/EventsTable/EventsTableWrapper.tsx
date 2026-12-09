import React, { useMemo } from "react";
import { OnSort, Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, words } from "@inmanta/web-console-core";
import { createEventsTablePresenter, EventsTablePresenter } from "./EventsTablePresenter";

interface Props {
  wrapInTd?: boolean;
  "aria-label"?: string;
  sort?: Sort.Type;
  setSort?: (sort: Sort.Type) => void;
}

export const EventsTableWrapper: React.FC<React.PropsWithChildren<Props>> = ({
  wrapInTd,
  children,
  sort,
  setSort,
  ...props
}) => {
  const tablePresenter = useMemo(() => createEventsTablePresenter(), []);
  const heads =
    sort && setSort ? (
      <HeadsWithSort sort={sort} setSort={setSort} tablePresenter={tablePresenter} />
    ) : (
      tablePresenter.getColumnHeadDisplayNames().map((column) => <Th key={column}>{column}</Th>)
    );

  return (
    <Table aria-label={props["aria-label"]}>
      <Thead>
        <Tr>
          <Th aria-hidden screenReaderText={words("common.emptyColumnHeader")} />
          {heads}
        </Tr>
      </Thead>
      {wrapInTd ? (
        <Tbody>
          <Tr>
            <Td colSpan={tablePresenter.getNumberOfColumns()}>{children}</Td>
          </Tr>
        </Tbody>
      ) : (
        children
      )}
    </Table>
  );
};

interface HeadsWithSortProps extends Required<Pick<Props, "setSort" | "sort">> {
  tablePresenter: EventsTablePresenter;
}

const HeadsWithSort: React.FC<HeadsWithSortProps> = ({ sort, setSort, tablePresenter }) => {
  const onSort: OnSort = (event, index, order) => {
    setSort({ name: sort.name, order });
  };
  // The events table is only sortable by one column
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

  return <>{heads}</>;
};
