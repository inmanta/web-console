import { OrchestratorProvider } from "@inmanta/web-console-core";

const notImplemented = (): never => {
  throw new Error("Method not implemented.");
};

/**
 * The orchestrator provider of the default dependency context: every method throws until the app
 * provides its own.
 */
export function DummyOrchestratorProvider(): OrchestratorProvider {
  return {
    getCommitHash: notImplemented,
    getServerVersion: notImplemented,
    isComposerEnabled: notImplemented,
    isOrderViewEnabled: notImplemented,
    isLicencedFeatureEnabled: notImplemented,
    isResourceDiscoveryEnabled: notImplemented,
    getEdition: notImplemented,
    isSupportEnabled: notImplemented,
    isLsmEnabled: notImplemented,
    getServerMajorVersion: notImplemented,
    getLicenseInformation: notImplemented,
    setAllFeatures: notImplemented,
  };
}
