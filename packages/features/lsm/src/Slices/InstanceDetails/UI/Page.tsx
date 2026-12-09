import React, { useEffect, useState } from "react";
import { getServiceTitle, words } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { useGetServiceModel } from "@inmanta/web-console-core/Queries/Slices/Service";
import {
  useGetInstance,
  useGetInstanceLogs,
} from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { InstanceDetailsContext } from "../Core/Context";
import { InstanceHeaderActions, VersionedPageTitle } from "./Components/Sections";
import { ServiceInstanceDetailsLayout } from "./ServiceInstanceDetailsLayout";
interface Props {
  serviceName: string;
  instanceDisplayName: string;
  instanceId: string;
  version: string;
}

/**
 * The ServiceInstanceDetails Component
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} serviceName - the name of the service
 *  @prop {string} instanceDisplayName - the display name of the instance
 *  @prop {string} instanceId - the uuid of the instance
 * @returns {React.FC<Props>}  A React Component that provides the context for the Service Instance Details.
 */
export const ServiceInstanceDetails: React.FC<Props> = ({
  serviceName,
  instanceDisplayName,
  instanceId,
  version,
}) => {
  const instanceDetails = useGetInstance(serviceName, instanceId).useContinuous();

  const logsQuery = useGetInstanceLogs(serviceName, instanceId).useContinuous(version);

  const serviceModelQuery = useGetServiceModel(serviceName).useOneTime();

  const pageTitle = words("instanceDetails.page.title")(
    getServiceTitle(serviceName, serviceModelQuery.data),
    instanceDisplayName
  );

  if (instanceDetails.isError) {
    return (
      <PageContainer pageTitle={pageTitle}>
        <ErrorView
          ariaLabel="Instance-Details-Error"
          title={words("instanceDetails.page.errorFallback.title")}
          message={instanceDetails.error?.message || words("instanceDetails.page.errorFallback")}
          retry={instanceDetails.refetch}
        />
      </PageContainer>
    );
  }

  if (instanceDetails.isLoading) {
    return (
      <PageContainer pageTitle={pageTitle}>
        <LoadingView ariaLabel="Instance-Details-Loading" />
      </PageContainer>
    );
  }

  return instanceDetails.data ? (
    <InstanceDetailsContext.Provider
      value={{
        instance: instanceDetails.data,
        logsQuery,
        serviceModelQuery,
      }}
    >
      <PageContainer
        aria-label="Instance-Details-Success"
        pageTitle={<VersionedPageTitle title={pageTitle} />}
        actions={<InstanceHeaderActions />}
      >
        <ServiceInstanceDetailsLayout />
      </PageContainer>
    </InstanceDetailsContext.Provider>
  ) : (
    // fallback errorView in case we get an empty data set.
    <PageContainer pageTitle={pageTitle}>
      <ErrorView
        ariaLabel="Instance-Details-Error"
        title={words("instanceDetails.page.noData.errorTitle")}
        message={words("instanceDetails.page.noData")}
        retry={instanceDetails.refetch}
      />
    </PageContainer>
  );
};

/**
 * The Page Component
 *
 * @note For testing purposes, the useRouteParams logic has been separated.
 * The useRouteParam has its own coverage.
 *
 * @returns {React.FC} A React Component to wrap the ServiceInstanceDetails.
 */
export const Page: React.FC = () => {
  const { service, instanceDisplayName, instanceId } = useRouteParams<"InstanceDetails">();
  const [selectedVersion] = useUrlStateWithString<string>({
    default: "",
    key: "version",
    route: "InstanceDetails",
  });
  const [initialVersion, setInitialVersion] = useState("-1");

  useEffect(() => {
    if (initialVersion === "-1") {
      setInitialVersion(selectedVersion);
    }
  }, [selectedVersion, initialVersion]);

  //if the initial version is -1, return null,
  //  it is done to avoid passing empty string to the InfiniteQuery before the version is set from the url, otherwise we would get inadequate data at initial load, and only after the update the correct one.
  if (initialVersion === "-1") {
    return null;
  }

  return (
    <ServiceInstanceDetails
      serviceName={service}
      instanceDisplayName={instanceDisplayName}
      instanceId={instanceId}
      version={initialVersion}
    />
  );
};
