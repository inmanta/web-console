import React, { useState } from "react";
import { BlockerFunction } from "react-router";
import { words } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { usePrompt } from "@inmanta/web-console-ui/Utils/usePrompt";
import { TabKey, Tabs } from "./Tabs";

// The URL search param that holds the open tab, set by the useUrlStateWithString call below.
const TAB_URL_PARAM = "state.Settings.tab";

/**
 * Checks whether a navigation leaves the Configuration tab: it opens another page, another
 * environment or another tab. Filter changes stay on the tab, so they don't count.
 */
const isLeavingConfigurationTab: BlockerFunction = ({ currentLocation, nextLocation }) => {
  if (currentLocation.pathname !== nextLocation.pathname) {
    return true;
  }

  const currentParams = new URLSearchParams(currentLocation.search);
  const nextParams = new URLSearchParams(nextLocation.search);

  return (
    currentParams.get("env") !== nextParams.get("env") ||
    currentParams.get(TAB_URL_PARAM) !== nextParams.get(TAB_URL_PARAM)
  );
};

/**
 * The Settings page. While the Configuration tab has unsaved changes, leaving the page, the
 * environment or the tab asks to discard them first.
 *
 * @returns {React.FC} The Settings page.
 */
export const Page: React.FC = () => {
  const [activeTab, setActiveTab] = useUrlStateWithString<TabKey>({
    default: TabKey.Environment,
    key: "tab",
    route: "Settings",
  });
  const [unsavedChangeCount, setUnsavedChangeCount] = useState(0);

  usePrompt(
    words("settings.configuration.unsavedChanges.leave"),
    unsavedChangeCount > 0,
    isLeavingConfigurationTab
  );

  return (
    <PageContainer pageTitle={words("settings.title")}>
      <Tabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unsavedChangeCount={unsavedChangeCount}
        onUnsavedChangeCountChange={setUnsavedChangeCount}
      />
    </PageContainer>
  );
};
