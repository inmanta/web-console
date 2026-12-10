import React, { useContext, useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { Agent } from "@inmanta/web-console-core/Domain/Agent";
import { createAgentsTablePresenter } from "./AgentsTablePresenter";
import { AgentsTableRow } from "./AgentsTableRow";

interface Props {
  agents: Agent[];
  sort: Sort.Type;
  setSort: (sort: Sort.Type) => void;
}

export const AgentsTable: React.FC<Props> = ({ agents, sort, setSort, ...props }) => {
  const { environmentHandler } = useContext(DependencyContext);
  const isHalted = environmentHandler.useIsHalted();
  const tablePresenter = useMemo(() => createAgentsTablePresenter(isHalted), [isHalted]);
  const onSort: OnSort = (event, index, order) => {
    setSort({
      name: tablePresenter.getColumnNameForIndex(index) as string,
      order,
    });
  };
  const activeSortIndex = tablePresenter.getIndexForColumnName(sort.name);
  const heads = tablePresenter.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
    const hasSort = tablePresenter.getSortableColumnNames().includes(apiName);
    const sortParams = hasSort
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
      <Th key={displayName} {...sortParams}>
        {displayName}
      </Th>
    );
  });

  return (
    <Table {...props} variant={TableVariant.compact} isStickyHeader>
      <Thead>
        <Tr>
          {heads}
          <Th modifier="fitContent" screenReaderText={words("common.emptyColumnHeader")} />
          <Th screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      {tablePresenter.createRows(agents).map((row) => (
        <AgentsTableRow row={row} key={row.name} />
      ))}
    </Table>
  );
};
