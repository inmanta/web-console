import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    InstanceDetails: { service: string; instanceDisplayName: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceDisplayName/:instanceId/details";

export const route = (base: string): Route<"InstanceDetails"> => ({
  kind: "InstanceDetails",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: (params) => words("instanceDetails.route.label")(params.instanceDisplayName),
  environmentRole: "Required",
});
