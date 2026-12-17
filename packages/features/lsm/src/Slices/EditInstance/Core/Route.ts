import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    EditInstance: { service: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceId/edit";

export const route = (base: string): Route<"EditInstance"> => ({
  kind: "EditInstance",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: () => words("inventory.editInstance.route.label"),
  environmentRole: "Required",
});
