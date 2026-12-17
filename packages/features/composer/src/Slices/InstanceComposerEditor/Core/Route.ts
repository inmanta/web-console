import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    InstanceComposerEditor: { service: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceId/composer";

/**
 * Creates a route object for the Instance Composer Editor.
 * @param base The base path for the route.
 * @returns The route object.
 */
export const route = (base: string): Route<"InstanceComposerEditor"> => ({
  kind: "InstanceComposerEditor",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: () => words("instanceComposer.title.edit"),
  environmentRole: "Required",
  fillsPage: true,
});
