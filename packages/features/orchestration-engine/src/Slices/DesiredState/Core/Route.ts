import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    DesiredState: undefined;
  }
}

export const path = "/desiredstate";

export const route = (base: string): Route<"DesiredState"> => ({
  kind: "DesiredState",
  parent: "Dashboard",
  path: `${base}${path}`,
  generateLabel: () => words("desiredState.title"),
  environmentRole: "Required",
});
