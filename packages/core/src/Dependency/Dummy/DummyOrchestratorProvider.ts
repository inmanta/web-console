import { OrchestratorProvider } from "@inmanta/web-console-core";

const notImplemented = (): never => {
  throw new Error("Method not implemented.");
};

/**
 * The placeholder orchestrator provider of the default dependency context and of `DependencyProvider`
 * when the app passes none. Every method throws.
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
