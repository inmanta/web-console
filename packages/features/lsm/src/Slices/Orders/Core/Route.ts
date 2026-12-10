import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    Orders: undefined;
  }
}

export const path = "/orders";

export const route = (base: string): Route<"Orders"> => ({
  kind: "Orders",
  parent: "Dashboard",
  path: `${base}${path}`,
  generateLabel: () => words("orders.route.label"),
  environmentRole: "Required",
});
