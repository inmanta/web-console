import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    DuplicateInstance: { service: string; instance: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instance/duplicate";

export const route = (base: string): Route<"DuplicateInstance"> => ({
  kind: "DuplicateInstance",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: () => words("inventory.duplicateInstance.route.label"),
  environmentRole: "Required",
});
