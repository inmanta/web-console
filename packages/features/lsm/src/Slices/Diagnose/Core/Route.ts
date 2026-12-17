import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    Diagnose: { service: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceId/diagnose";

export const route = (base: string): Route<"Diagnose"> => ({
  kind: "Diagnose",
  parent: "Inventory",
  path: `${base}${path}`,
  generateLabel: () => words("diagnose.title"),
  environmentRole: "Required",
});
