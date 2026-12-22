import { OrchestratorProvider, UrlManager } from "@inmanta/web-console-core";

/**
 * Builds the links to the documentation and the API docs of the orchestrator.
 *
 * @param orchestratorProvider gives the edition and version the documentation link points to
 * @param baseUrl the url of the orchestrator API
 */
export function UrlManagerImpl(
  orchestratorProvider: OrchestratorProvider,
  baseUrl: string
): UrlManager {
  return {
    getDocumentationLink() {
      if (orchestratorProvider.getEdition().includes("Open Source")) {
        return `https://docs.inmanta.com/community/${orchestratorProvider.getServerVersion()}`;
      }

      return `https://docs.inmanta.com/inmanta-service-orchestrator/${orchestratorProvider.getServerMajorVersion()}/`;
    },
    getGeneralAPILink() {
      return `${baseUrl}/api/v2/docs`;
    },
    getLSMAPILink(environment) {
      return `${baseUrl}/lsm/v1/service_catalog_docs?environment=${environment}`;
    },
    getApiUrl() {
      return baseUrl;
    },
  };
}
