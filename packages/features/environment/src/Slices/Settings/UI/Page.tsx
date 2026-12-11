import React, { useState } from "react";
import { BlockerFunction } from "react-router";
import { RouteKind, words } from "@inmanta/web-console-core";
import { getUrlStateValue, useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { usePrompt } from "@inmanta/web-console-ui/Utils/usePrompt";
import { HaltedBanner } from "./HaltedBanner";
import { TabKey, Tabs } from "./Tabs";

const TAB_URL_STATE: { route: RouteKind; key: string } = { route: "Settings", key: "tab" };

const isLeavingConfigurationTab: BlockerFunction = ({ currentLocation, nextLocation }) => {
  if (currentLocation.pathname !== nextLocation.pathname) {
    return true;
  }

  const currentParams = new URLSearchParams(currentLocation.search);
  const nextParams = new URLSearchParams(nextLocation.search);

  return (
    currentParams.get("env") !== nextParams.get("env") ||
    getUrlStateValue(currentLocation.search, TAB_URL_STATE) !==
      getUrlStateValue(nextLocation.search, TAB_URL_STATE)
  );
};

/**
 * The Settings page, with a banner above its title while the environment is halted. While the
 * Configuration tab has unsaved changes, leaving the page, the environment or the tab asks to
 * discard them first.
 *
 * @returns {React.FC} The Settings page.
 */
export const Page: React.FC = () => {
  const [activeTab, setActiveTab] = useUrlStateWithString<TabKey>({
    ...TAB_URL_STATE,
    default: TabKey.Environment,
  });
  const [unsavedChangeCount, setUnsavedChangeCount] = useState(0);

  usePrompt(
    words("settings.configuration.unsavedChanges.leave"),
    unsavedChangeCount > 0,
    isLeavingConfigurationTab
  );

  return (
    <>
      <HaltedBanner />
      <PageContainer pageTitle={words("settings.title")}>
        <Tabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unsavedChangeCount={unsavedChangeCount}
          onUnsavedChangeCountChange={setUnsavedChangeCount}
        />
      </PageContainer>
    </>
  );
};
