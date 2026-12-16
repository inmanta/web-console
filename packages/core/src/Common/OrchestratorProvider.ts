import { useEffect, useState } from "react";
import {
  OrchestratorProvider as OrchestratorProviderType,
  Feature,
  Extension,
  ServerStatus,
  StatusLicense,
  EXTENSION_LIST,
  FEATURE_LIST,
} from "@inmanta/web-console-core";

/**
 * Safe default returned by get() before the serverstatus response has been received,
 * so that consumers reading feature flags before initialization degrade instead of throwing.
 */
const DEFAULT_FEATURES: Pick<
  ServerStatus,
  "features" | "extensions" | "version" | "edition" | "slices"
> = {
  features: [],
  extensions: [],
  version: "",
  edition: "",
  slices: [],
};

/**
 * Represents the primary feature manager.
 * Implements the OrchestratorProvider interface.
 */
export const OrchestratorProvider = (commitHash: string = ""): OrchestratorProviderType => {
  const [features, setFeatures] = useState<Pick<
    ServerStatus,
    "features" | "extensions" | "version" | "edition" | "slices"
  > | null>(null);

  function getCommitHash(): string {
    return commitHash;
  }

  function get(): Pick<ServerStatus, "features" | "extensions" | "version" | "edition" | "slices"> {
    if (!features) {
      return DEFAULT_FEATURES;
    }

    return features;
  }

  function getExtensions(): string[] {
    return get().extensions.map((extension) => extension.name);
  }

  function isExtensionEnabled(extension: Extension): boolean {
    return getExtensions().includes(extension);
  }

  function isLicencedFeatureEnabled(featureSlice: Feature): boolean {
    return get().features.some(
      (feature) => feature.slice === featureSlice && feature.value === true
    );
  }

  function isSupportEnabled(): boolean {
    return isExtensionEnabled(EXTENSION_LIST.support);
  }

  function isLsmEnabled(): boolean {
    return isExtensionEnabled(EXTENSION_LIST.lsm);
  }

  function isResourceDiscoveryEnabled(): boolean {
    return isLicencedFeatureEnabled(FEATURE_LIST.resource);
  }

  function isOrderViewEnabled(): boolean {
    return isLicencedFeatureEnabled(FEATURE_LIST.order);
  }

  function isComposerEnabled(): boolean {
    return isLicencedFeatureEnabled(FEATURE_LIST.composer);
  }

  function getServerMajorVersion(): string {
    const serverStatus = get();

    return serverStatus.version.split(".")[0];
  }

  /** The server version without its `.dev` suffix. */
  function getServerVersion(): string {
    const fullVersion = get().version;

    return fullVersion.indexOf(".dev") > -1
      ? fullVersion.substring(0, fullVersion.indexOf(".dev"))
      : fullVersion;
  }

  function getEdition(): string {
    return get().edition;
  }

  function getLicenseInformation(): StatusLicense | undefined {
    const serverStatus = get();
    const licenceInformation = serverStatus.slices.find(
      (slice) => slice.name === "license.license"
    );

    return licenceInformation?.status;
  }

  function setAllFeatures(
    features: Pick<ServerStatus, "features" | "extensions" | "version" | "edition" | "slices">
  ): void {
    setFeatures(features);
  }

  useEffect(() => {
    console.info(`[inmanta-web-console] Commit: ${commitHash}`);
  }, [commitHash]);

  return {
    getCommitHash,
    isLicencedFeatureEnabled,
    isSupportEnabled,
    isLsmEnabled,
    isResourceDiscoveryEnabled,
    isOrderViewEnabled,
    isComposerEnabled,
    getServerMajorVersion,
    getServerVersion,
    getEdition,
    getLicenseInformation,
    setAllFeatures,
  };
};
