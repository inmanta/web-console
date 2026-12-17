import React, { useContext } from "react";
import { Flex, FlexItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { StateLabel } from "@inmanta/web-console-feature-lsm/Components/StateLabel";
import { ResourceActions } from "@inmanta/web-console-ui/Components/ResourceActions";
import { InstanceDetailsContext } from "../../../Core/Context";
import { buildInstanceResourceActionScopes } from "../../Utils/resourceActionScopes";
import { InstanceActions } from "../InstanceActions";

/**
 * The Service Instance Details header actions: the Deploy/Repair/Dry run split button (scoped to this
 * instance, plus its owned services when the catalog offers them) and the InstanceActions menu.
 * A dry run can select one of the instance's own versions, labelled with its lifecycle state.
 * Rendered only on the latest version; requires the ServiceInstanceDetails context.
 */
export const InstanceHeaderActions: React.FC = () => {
  const { instance, serviceModelQuery } = useContext(InstanceDetailsContext);

  const [selectedVersion] = useUrlStateWithString<string>({
    default: String(instance.version),
    key: "version",
    route: "InstanceDetails",
  });

  const isLatest = selectedVersion === String(instance.version);

  if (!isLatest) {
    return null;
  }

  const total = instance.deployment_progress?.total;
  const ownedEntities = serviceModelQuery.data?.owned_entities ?? [];

  const scopes = buildInstanceResourceActionScopes({
    instanceId: instance.id,
    total,
    ownedEntities,
  });

  // Counts only an explicit zero as no resources: a null total means unknown.
  const hasNoResources = total != null && Number(total) === 0;
  const hasNothingToDeploy = ownedEntities.length === 0 && hasNoResources;

  const resolveDisabledReason = (): string | undefined => {
    if (instance.deleted) {
      return words("resources.resourceActions.instance.deleted.disabled");
    }
    if (serviceModelQuery.isLoading) {
      return words("resources.resourceActions.catalog.loading");
    }
    if (serviceModelQuery.isError) {
      return words("resources.resourceActions.catalog.error");
    }
    if (hasNothingToDeploy) {
      return words("resources.resourceActions.instance.empty.disabled");
    }

    return undefined;
  };

  const disabledReason = resolveDisabledReason();
  const identityAttributeValue = instance.service_identity_attribute_value;
  const instanceLabels: Record<string, string> =
    identityAttributeValue === undefined ? {} : { [instance.id]: identityAttributeValue };

  return (
    <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapMd" }}>
      <FlexItem>
        <ResourceActions
          scopes={scopes}
          tooltips={{
            deploy: words("resources.resourceActions.deploy.tooltip.instance"),
            repair: words("resources.resourceActions.repair.tooltip.instance"),
            dryRun: words("resources.resourceActions.dryRun.tooltip.instance"),
          }}
          disabledReason={disabledReason}
          instanceLabels={instanceLabels}
          instance={{
            id: instance.id,
            serviceEntity: instance.service_entity,
            label: identityAttributeValue ?? instance.id,
            renderState: (state) => <StateLabel state={state} service={serviceModelQuery.data} />,
          }}
        />
      </FlexItem>
      <FlexItem>
        <InstanceActions />
      </FlexItem>
    </Flex>
  );
};
