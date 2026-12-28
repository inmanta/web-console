import React from "react";
import { Tab, TabContent, Tabs } from "@patternfly/react-core";
import { ServiceModel, words } from "@inmanta/web-console-core";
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

const ATTRIBUTES_TAB_KEY = "attributes";
const ATTRIBUTES_TAB_CONTENT_ID = "service-details-tabcontent-attributes";

/**
 * The tabs of the Service Details. The content of the Attributes tab sits outside `Tabs`, so it can
 * fill the height left below the tab bar and its list and details scroll instead of the page.
 *
 * @props {Props} props - The component props
 *  @prop {ServiceModel} service - The service the tabs are about
 *
 * @returns {React.FC<Props>} The tabs with the content of the active one
 */
export const CatalogTabs: React.FunctionComponent<Props> = ({ service }) => {
  const [activeTabKey, setActiveTabKey] = useUrlStateWithString<string>({
    default: "details",
    key: `tab-${service.name}`,
    route: "Catalog",
  });
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };

  return (
    <>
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
        <Tab
          eventKey={ATTRIBUTES_TAB_KEY}
          title="Attributes"
          tabContentId={ATTRIBUTES_TAB_CONTENT_ID}
        />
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
      {activeTabKey === ATTRIBUTES_TAB_KEY && (
        <TabContent
          eventKey={ATTRIBUTES_TAB_KEY}
          id={ATTRIBUTES_TAB_CONTENT_ID}
          activeKey={activeTabKey}
          aria-label={words("attributes")}
          style={{ flex: "1 1 auto", minHeight: 0 }}
        >
          <AttributesTab key={service.name} service={service} />
        </TabContent>
      )}
    </>
  );
};
