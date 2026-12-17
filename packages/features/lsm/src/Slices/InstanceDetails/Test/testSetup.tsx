import React from "react";
import { loader } from "@monaco-editor/react";
import { Page } from "@patternfly/react-core";
import { RenderResult } from "@testing-library/react";
import { FeatureModule, getFeatureRoutes } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { EnvironmentDetails, stubRoute } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ServiceInstanceDetails } from "../UI/Page";

/** The display name of the instance the Instance Details setup opens. */
export const instanceName = "core1";

/**
 * Renders `ui` in the test setup of the Instance Details page: at the url of the page, with the
 * environment's expert mode and the routes of the features.
 *
 * @param {React.ReactNode} ui - what to render.
 * @param {boolean} expertMode - whether to activate the expert mode in the state or not.
 * @param {FeatureModule[]} features - the features of the app. Defaults to the lsm feature.
 * @returns {RenderResult} The result of rendering `ui`; its `rerender` keeps the setup
 */
export const renderWithInstanceDetailsSetup = (
  ui: React.ReactNode,
  expertMode: boolean = false,
  features: FeatureModule[] = [lsmFeature]
): RenderResult => {
  loader.init();

  return renderWithProviders(ui, {
    initialEntries: [
      "/lsm/catalog/mobileCore/inventory/core1/1d96a1ab/details?env=c85c0a64-ed45-4cba-bdc5-703f65a225f7",
    ],
    env: { ...EnvironmentDetails.a, settings: { enable_lsm_expert_mode: expertMode } },
    features,
    routes: [...getFeatureRoutes(features), stubRoute("CompileDetails")],
  });
};

/**
 * Mock setup for the test cases of the Instance Details page: renders the page.
 *
 * @param {boolean} expertMode - whether to activate the expert mode in the state or not.
 * @param {FeatureModule[]} features - the features of the app. Defaults to the lsm feature.
 * @returns {RenderResult} The result of rendering the Instance Details page
 */
export const setupServiceInstanceDetails = (
  expertMode: boolean = false,
  features: FeatureModule[] = [lsmFeature]
): RenderResult =>
  renderWithInstanceDetailsSetup(
    <Page>
      <ServiceInstanceDetails
        instanceDisplayName={instanceName}
        serviceName="mobileCore"
        instanceId="1d96a1ab"
        version="1"
      />
    </Page>,
    expertMode,
    features
  );
