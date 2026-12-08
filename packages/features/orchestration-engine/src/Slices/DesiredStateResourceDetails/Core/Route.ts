import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    DesiredStateResourceDetails: { version: string; resourceId: string };
  }
}

export const path = "/desiredstate/:version/resource/:resourceId";

export const route = (base: string): Route<"DesiredStateResourceDetails"> => ({
  kind: "DesiredStateResourceDetails",
  parent: "DesiredStateDetails",
  path: `${base}${path}`,
  generateLabel: () => words("desiredState.resourceDetails.title"),
  environmentRole: "Required",
});
