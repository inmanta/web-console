import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    Events: { service: string; instanceId: string };
  }
}

export const path = "/lsm/catalog/:service/inventory/:instanceId/events";

export const route = (base: string): Route<"Events"> => ({
  kind: "Events",
  parent: "Inventory",
  generateLabel: () => words("events.title"),
  path: `${base}${path}`,
  environmentRole: "Required",
});
