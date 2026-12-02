import React, { useContext } from "react";
import { InstanceAttributeModel } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { InstanceDetailsContext } from "@inmanta/web-console-feature-lsm/Slices/ServiceInstanceDetails/Core/Context";
import {
  AttributeSets,
  AttributeViews,
  AttributeViewToggles,
  getAttributeSetsFromInstance,
  getAvailableAttributesSets,
} from "@inmanta/web-console-feature-lsm/Slices/ServiceInstanceDetails/UI/Utils";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { AttributesCompare } from "./AttributesCompare";
import { AttributesEditor } from "./AttributesEditor";
import { AttributesTable } from "./AttributesTable";
import { NoDataState } from "./NoDataState";

interface Props {
  selectedView: AttributeViews;
}

/**
 * The AttributesProvider Component
 *
 * This component handles the loading and error state of the view.
 * It will set the dropdownOptions and filter out the attributesSet based on the selectedVersion.
 *
 * @props {Props} - The props of the component
 *  @prop {AttributeViews} selectedView - the active selected view
 * @returns {React.FC<>} A React Component displaying the Attributes depending on the toggled AttributeView.
 */
export const AttributesViewProvider: React.FC<Props> = ({ selectedView }) => {
  const { logsQuery, serviceModelQuery, instance } = useContext(InstanceDetailsContext);

  const [selectedVersion] = useUrlStateWithString<string>({
    default: String(instance.version),
    key: "version",
    route: "InstanceDetails",
  });
  const isLatest = selectedVersion === String(instance.version);

  if (logsQuery.isLoading || serviceModelQuery.isLoading) {
    return <LoadingView />;
  }

  if (!logsQuery.data || !serviceModelQuery.data) {
    return <NoDataState />;
  }

  let attributeSets: Partial<Record<AttributeSets, InstanceAttributeModel>>;

  if (!isLatest) {
    attributeSets = getAvailableAttributesSets(logsQuery.data, selectedVersion);
  } else {
    attributeSets = getAttributeSetsFromInstance(instance);
  }

  const dropdownOptions = Object.keys(attributeSets);

  if (!dropdownOptions.length) {
    return <NoDataState />;
  }

  return (
    <>
      {selectedView === AttributeViewToggles.TABLE && (
        <AttributesTable
          attributeSets={attributeSets}
          dropdownOptions={dropdownOptions}
          serviceModel={serviceModelQuery.data}
        />
      )}
      {selectedView === AttributeViewToggles.EDITOR && (
        <AttributesEditor
          attributeSets={attributeSets}
          dropdownOptions={dropdownOptions}
          service_entity={instance.service_entity}
          selectedVersion={selectedVersion}
        />
      )}
      {selectedView === AttributeViewToggles.COMPARE && (
        <AttributesCompare instanceLogs={logsQuery.data} selectedVersion={selectedVersion} />
      )}
    </>
  );
};
