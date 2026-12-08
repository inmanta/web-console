import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    DuplicateInstance: { service: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceId/duplicate";

export const route = (base: string): Route<"DuplicateInstance"> => ({
  kind: "DuplicateInstance",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: () => words("inventory.duplicateInstance.route.label"),
  environmentRole: "Required",
});
