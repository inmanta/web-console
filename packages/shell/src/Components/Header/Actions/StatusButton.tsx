import React, { useContext, useEffect, useState } from "react";
import { ButtonVariant, ToolbarItem, Tooltip } from "@patternfly/react-core";
import { PortIcon } from "@patternfly/react-icons";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useGetHealth } from "@inmanta/web-console-core/Queries/Slices/Server";
import { Link } from "@inmanta/web-console-ui/Components/Link";

export const StatusButton: React.FC = () => {
  const [isEnvironmentDown, setIsEnvironmentDown] = useState(false);
  const { routeManager } = useContext(DependencyContext);
  const { isError: isHealthDown } = useGetHealth().useContinuous();

  useEffect(() => {
    const changeStatusToRed = () => setIsEnvironmentDown(true);
    const changeStatusToCurrent = () => setIsEnvironmentDown(false);

    document.addEventListener("status-down", changeStatusToRed);
    document.addEventListener("status-up", changeStatusToCurrent);

    return () => {
      document.removeEventListener("status-down", changeStatusToRed);
      document.removeEventListener("status-up", changeStatusToCurrent);
    };
  }, []);

  const statusColor = isEnvironmentDown || isHealthDown ? "red" : "currentColor";

  return (
    <PaddedToolbarItem>
      <Tooltip content={words("dashboard.status_page.tooltip")} position="bottom">
        <Link
          pathname={routeManager.getUrl("Status", undefined)}
          envOnly
          buttonVariant={ButtonVariant.plain}
          icon={<StyledIcon color={statusColor} />}
          aria-label="ServerStatus action"
        />
      </Tooltip>
    </PaddedToolbarItem>
  );
};

const StyledIcon = styled(PortIcon)`
  color: ${(props) => props.color};
`;

const PaddedToolbarItem = styled(ToolbarItem)`
  padding-left: 8px;
  padding-right: 8px;
`;
