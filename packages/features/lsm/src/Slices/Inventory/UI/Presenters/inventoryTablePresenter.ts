import {
  Row,
  ServiceInstanceModel,
  ServiceInstanceModelWithTargetStates,
  ServiceModel,
  getUuidFromRaw,
  words,
} from "@inmanta/web-console-core";
import {
  getTransferForType,
  isTransferDisabled,
} from "@inmanta/web-console-feature-lsm/Common/stateUtils";
import { ColumnHead, createTablePresenter } from "@inmanta/web-console-ui/Presenters";

const instanceToRow = (instance: ServiceInstanceModel, service: ServiceModel): Row => {
  const {
    id,
    created_at,
    last_updated,
    version,
    environment,
    service_entity,
    state,
    deployment_progress,
    service_identity_attribute_value,
    deleted,
  } = instance;
  const deleteTransfer = getTransferForType(instance, "on_delete", service);

  return {
    id: getUuidFromRaw(id),
    state,
    createdAt: created_at,
    updatedAt: last_updated,
    version,
    environment,
    service_entity,
    deploymentProgress: deployment_progress,
    serviceIdentityValue: service_identity_attribute_value,
    deleted,
    editDisabled: isTransferDisabled(instance, "on_update", service),
    deleteDisabled: deleteTransfer === undefined,
    deleteWebConfirm: deleteTransfer?.annotations?.web_confirm,
  };
};

/**
 * The name of the inventory's first column: the service identity's display name, else its key,
 * else "Id" for a service without a service identity.
 *
 * @example getIdColumnName("service_id", "Service ID") // "Service ID"
 */
export const getIdColumnName = (
  serviceIdentity?: string,
  serviceIdentityDisplayName?: string | null
): string => {
  if (serviceIdentityDisplayName && serviceIdentity) {
    return serviceIdentityDisplayName;
  }
  if (serviceIdentity) {
    return serviceIdentity;
  }

  return words("id");
};

/**
 * Table presenter for the Service Inventory. When a service identity is set, its
 * column replaces the default id column and becomes sortable.
 *
 * @example createInventoryTablePresenter("service_id", "Service ID").shouldUseServiceIdentity() // true
 */
export const createInventoryTablePresenter = (
  serviceIdentity?: string,
  serviceIdentityDisplayName?: string | null
) => {
  const getIdColumnApiName = (): string => serviceIdentity ?? "id";

  const idColumnName = getIdColumnName(serviceIdentity, serviceIdentityDisplayName);

  const columnHeads: ColumnHead[] = [
    { displayName: idColumnName, apiName: getIdColumnApiName() },
    { displayName: words("inventory.column.state"), apiName: "state" },
    {
      displayName: words("inventory.collumn.deploymentProgress"),
      apiName: "deployment_progress",
    },
    { displayName: words("created"), apiName: "created_at" },
    { displayName: words("updated"), apiName: "last_updated" },
  ];

  const sortableColumns = ["state", "created_at", "last_updated"];

  if (serviceIdentity) {
    sortableColumns.push(serviceIdentity);
  }

  const base = createTablePresenter<ServiceInstanceModelWithTargetStates, Row, ServiceModel>({
    columnHeads,
    sortableColumns,
    createRows: (instances, service) =>
      instances.map((instance) => instanceToRow(instance, service)),
  });

  return {
    ...base,
    getIdColumnName: (): string => idColumnName,
    getIdColumnApiName,
    shouldUseServiceIdentity: (): boolean => !!serviceIdentity,
  };
};
