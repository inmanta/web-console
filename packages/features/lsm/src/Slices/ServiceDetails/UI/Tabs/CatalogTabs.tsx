import React from "react";
import { Tabs, Tab } from "@patternfly/react-core";
import { ServiceModel } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { stickyTabsStyle } from "@inmanta/web-console-ui/Components/IconTabs";
import { AttributesTab } from "./Attributes/AttributesTab";
import { CallbacksView } from "./Callbacks";
import { Config } from "./Config";
import { Details } from "./Details";
import { LifecycleTable } from "./LifecycleTable";

interface Props {
  service: ServiceModel;
}

export const CatalogTabs: React.FunctionComponent<Props> = ({ service }) => {
  const [activeTabKey, setActiveTabKey] = useUrlStateWithString({
    default: "details",
    key: `tab-${service.name}`,
    route: "Catalog",
  });
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };

  return (
    <Tabs
      title=""
      activeKey={activeTabKey}
      onSelect={handleTabClick}
      mountOnEnter
      style={stickyTabsStyle}
    >
      <Tab eventKey="details" title="Details">
        <Details instanceSummary={service.instance_summary} states={service.lifecycle.states} />
      </Tab>
      <Tab eventKey="attributes" title="Attributes">
        <AttributesTab key={service.name} service={service} />
      </Tab>
      <Tab eventKey="lifecycle_states" title="Lifecycle States">
        <LifecycleTable lifecycle={service.lifecycle} />
      </Tab>
      <Tab eventKey="config" title="Config">
        <Config serviceName={service.name} />
      </Tab>
      <Tab eventKey="callbacks" title="Callbacks">
        <CallbacksView serviceName={service.name} />
      </Tab>
    </Tabs>
  );
};
