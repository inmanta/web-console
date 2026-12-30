import React from "react";
import { Badge, Tooltip } from "@patternfly/react-core";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { findLifecycleState, LifecycleModel, StateModel, words } from "@inmanta/web-console-core";
import { InstanceStateLabel } from "@inmanta/web-console-ui/Components/InstanceState";

/**
 * Renders a state name as a resolved `InstanceStateLabel` (web_label/web_icon/
 * web_description, issue #7094) when it matches a known lifecycle state, falling
 * back to the raw name (e.g. `null` error targets aren't real states).
 *
 * @param {string | null} stateName - the state name to resolve
 * @param {StateModel[]} states - the lifecycle's known states
 * @returns {React.ReactNode} the resolved state presentation
 */
const renderState = (stateName: string | null, states: StateModel[]): React.ReactNode => {
  if (!stateName) {
    return stateName;
  }

  const state = findLifecycleState(states, stateName);

  if (!state) {
    return stateName;
  }

  return (
    <InstanceStateLabel name={state.name} label={state.label} annotations={state.annotations} />
  );
};

export const LifecycleTable: React.FunctionComponent<{
  lifecycle: LifecycleModel;
}> = (props) => {
  const columns = [
    words("catalog.lifecycle.column.source"),
    words("catalog.lifecycle.column.target"),
    words("catalog.lifecycle.column.error"),
    words("catalog.lifecycle.column.targetOperation"),
    words("catalog.lifecycle.column.errorOperation"),
    words("catalog.lifecycle.column.description"),
    words("catalog.lifecycle.column.eventTrigger"),
  ];
  const eventTriggerColumnNames = [
    "api_set_state",
    "resource_based",
    "auto",
    "on_update",
    "on_delete",
  ];

  const rows = props.lifecycle.transfers.map((transferRow) => {
    const validate = transferRow.validate ? (
      <Tooltip key={"validate-tooltip"} content={words("catalog.lifecycle.validate.tooltip")}>
        <Badge key={"validate"} isRead={!transferRow.validate}>
          {words("catalog.lifecycle.validate")}
        </Badge>
      </Tooltip>
    ) : (
      ""
    );

    const config = transferRow.config_name ? (
      <Tooltip
        key={"config-tooltip"}
        content={words("catalog.lifecycle.config.tooltip")(transferRow.config_name)}
      >
        <Badge key={"config_name"} isRead={!transferRow.config_name}>
          {transferRow.config_name}
        </Badge>
      </Tooltip>
    ) : (
      ""
    );

    const eventTrigger = (
      <Badge key={"trigger-label"}>
        {eventTriggerColumnNames
          .filter((name) => transferRow[name])
          .map((trigger) =>
            trigger
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.substring(1))
              .join(" ")
          )}
      </Badge>
    );
    const eventTriggerColumn = (
      <React.Fragment>
        {validate} {config} {eventTrigger}
      </React.Fragment>
    );

    return {
      cells: [
        renderState(transferRow.source, props.lifecycle.states),
        renderState(transferRow.target, props.lifecycle.states),
        renderState(transferRow.error, props.lifecycle.states),
        transferRow.target_operation,
        transferRow.error_operation,
        transferRow.description,
        eventTriggerColumn,
      ],
      key: transferRow.config_name,
    };
  });

  return (
    <Table aria-label="Lifecycle">
      <Thead>
        <Tr>
          {columns.map((column: string) => (
            <Th key={column}>{column}</Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {rows.map((row) => (
          <Tr key={row.key}>
            {row.cells.map((cell, index) => (
              <Td key={`${row.key}${index}`}>{cell}</Td>
            ))}
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};
