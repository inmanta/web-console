import React, { useContext } from "react";
import { useLocation, useNavigate } from "react-router";
import { ButtonVariant, Flex, FlexItem } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import styled from "styled-components";
import { Row, ServiceModel, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { CopyMultiOptions } from "@inmanta/web-console-feature-lsm/Components/CopyMultiOptions";
import { DeploymentProgressBar } from "@inmanta/web-console-feature-lsm/Components/DeploymentProgressBar";
import { StateLabel } from "@inmanta/web-console-feature-lsm/Components/StateLabel";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { Link } from "@inmanta/web-console-ui/Components/Link";
import { IdWithCopy } from "./Components";
import { RowActions } from "./Components/RowActionsMenu/RowActions";

interface Props {
  row: Row;
  shouldUseServiceIdentity?: boolean;
  idDataLabel: string;
  service: ServiceModel;

  /** The `web_title` of the service, or its name when it has none. */
  serviceTitle: string;
}

export const InstanceRow: React.FC<Props> = ({
  row,
  shouldUseServiceIdentity,
  idDataLabel,
  service,
  serviceTitle,
}) => {
  const { routeManager } = useContext(DependencyContext);

  const instanceDetailsPath = routeManager.getUrl("InstanceDetails", {
    service: service.name,
    instanceDisplayName: row.serviceIdentityValue || row.id.full,
    instanceId: row.id.full,
  });
  const { search } = useLocation();
  const navigate = useNavigate();

  const navigateToResourcesTab = () => {
    const resourcesTabSearch = new URLSearchParams(search);

    resourcesTabSearch.set("state.InstanceDetails.tab", "Resources");
    navigate({ pathname: instanceDetailsPath, search: resourcesTabSearch.toString() });
  };

  return (
    <Tbody>
      <Tr
        className={row.deleted ? "danger" : ""}
        id={`instance-row-${row.id.short}`}
        aria-label="InstanceRow-Intro"
      >
        {shouldUseServiceIdentity && row.serviceIdentityValue ? (
          <Td dataLabel={idDataLabel} aria-label={`IdentityCell-${row.serviceIdentityValue}`}>
            {row.serviceIdentityValue}
            <CopyMultiOptions options={[row.serviceIdentityValue, row.id.full]} />
          </Td>
        ) : (
          <Td dataLabel={idDataLabel} aria-label={`IdCell-${row.id.short}`}>
            <IdWithCopy uuid={row.id} />
          </Td>
        )}
        <Td dataLabel={words("inventory.column.state")}>
          <StateLabel service={service} state={row.state} />
        </Td>
        <Td dataLabel={words("inventory.collumn.deploymentProgress")}>
          <ActionWrapper
            id={`instance-row-resources-${row.id.short}`}
            aria-label="deploy-progress"
            onClick={navigateToResourcesTab}
          >
            <DeploymentProgressBar progress={row.deploymentProgress} />
          </ActionWrapper>
        </Td>
        <Td dataLabel={words("created")}>
          <DateWithTooltip timestamp={row.createdAt} />
        </Td>
        <Td dataLabel={words("updated")}>
          <DateWithTooltip timestamp={row.updatedAt} />
        </Td>
        <Td dataLabel="actions" isActionCell>
          <Flex flexWrap={{ default: "nowrap" }}>
            <FlexItem>
              <Link
                aria-label="instance-details-link"
                pathname={instanceDetailsPath}
                buttonVariant={ButtonVariant.link}
                fitContent
              >
                {words("instanceDetails.button")}
              </Link>
            </FlexItem>
            <FlexItem>
              <RowActions
                instanceId={row.id.full}
                serviceIdentityValue={row.serviceIdentityValue}
                serviceName={service.name}
                serviceTitle={serviceTitle}
                editDisabled={row.editDisabled}
                deleteDisabled={row.deleteDisabled}
                deleteWebConfirm={row.deleteWebConfirm}
                diagnoseDisabled={row.deleted}
                instanceVersion={row.version}
              />
            </FlexItem>
          </Flex>
        </Td>
      </Tr>
    </Tbody>
  );
};

const ActionWrapper = styled.span`
  cursor: pointer;
`;
