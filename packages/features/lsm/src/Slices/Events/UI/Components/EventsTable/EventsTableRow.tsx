import React from "react";
import {
  ButtonVariant,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from "@patternfly/react-core";
import { ExpandableRowContent, Tbody, Td, Tr } from "@patternfly/react-table";
import { EventRow, words } from "@inmanta/web-console-core";
import { EventIcon } from "@inmanta/web-console-feature-lsm/Components/EventIcon";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { RouteLink } from "@inmanta/web-console-ui/Components/Link";

interface Props {
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  numberOfColumns: number;
  row: EventRow;
}

export const EventsTableRow: React.FC<Props> = ({
  row,
  index,
  isExpanded,
  onToggle,
  numberOfColumns,
}) => (
  <Tbody isExpanded={false}>
    <Tr
      id={`event-row-${row.id}`}
      aria-label="Event table row"
      className={row.isErrorTransition ? "warning" : ""}
      isStriped={row.ignoredTransition}
    >
      <Td
        expand={{
          rowIndex: index,
          isExpanded,
          onToggle,
        }}
      />
      <Td>
        <EventIcon eventType={row.eventType} />
      </Td>
      <Td>
        <DateWithTooltip timestamp={row.timestamp} />
      </Td>
      <Td>{row.serviceInstanceVersion as React.ReactNode}</Td>
      <Td>{row.source}</Td>
      <Td>{row.destination}</Td>
    </Tr>
    <Tr
      isExpanded={isExpanded}
      data-testid={`details_${row.id}`}
      className={row.isErrorTransition ? "warning" : ""}
      isStriped={row.ignoredTransition}
    >
      <Td colSpan={numberOfColumns}>
        <ExpandableRowContent>
          <DescriptionList>
            <DescriptionListGroup>
              <DescriptionListTerm>{words("message")}</DescriptionListTerm>
              <DescriptionListDescription>{row.message}</DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>{words("events.details.title")}</DescriptionListTerm>
              <DescriptionListDescription>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "Liberation Mono",
                  }}
                >
                  <code>{JSON.stringify(row.fullJson, null, 2)}</code>
                </pre>
              </DescriptionListDescription>
            </DescriptionListGroup>
            {row.idCompileReport && (
              <RouteLink
                kind="CompileDetails"
                params={{ id: row.idCompileReport }}
                buttonVariant={ButtonVariant.link}
                isInline
              >
                {words("events.details.compileReport")}
              </RouteLink>
            )}
          </DescriptionList>
        </ExpandableRowContent>
      </Td>
    </Tr>
  </Tbody>
);
