import React from "react";
import { ButtonVariant } from "@patternfly/react-core";
import { Tbody, Td, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { CompileReportRow } from "@inmanta/web-console-feature-orchestration-engine/Slices/CompileReports/Core/types";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { RouteLink } from "@inmanta/web-console-ui/Components/Link";
import { CompileStatusLabel } from "./Components";

interface Props {
  row: CompileReportRow;
}

export const CompileReportsTableRow: React.FC<Props> = ({ row }) => {
  return (
    <Tbody isExpanded={false}>
      <Tr aria-label="Compile Reports Table Row">
        <Td width={10} dataLabel={words("compileReports.columns.requested")}>
          <DateWithTooltip timestamp={row.requested} />
        </Td>
        <Td modifier="fitContent" dataLabel={words("status")}>
          <CompileStatusLabel status={row.status} />
        </Td>
        <Td dataLabel={words("message")}>{row.message}</Td>
        <Td dataLabel={words("compileReports.columns.waitTime")}>{row.waitTime}</Td>
        <Td dataLabel={words("compileReports.columns.compileTime")}>{row.compileTime}</Td>
        <Td modifier="fitContent" isActionCell>
          <RouteLink
            kind="CompileDetails"
            params={{ id: row.id }}
            buttonVariant={ButtonVariant.link}
            fitContent
          >
            {words("showDetails")}
          </RouteLink>
        </Td>
      </Tr>
    </Tbody>
  );
};
