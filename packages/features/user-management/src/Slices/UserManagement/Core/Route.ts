import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    UserManagement: undefined;
  }
}

export const path = "/user_management";

export const route = (base: string): Route<"UserManagement"> => ({
  kind: "UserManagement",
  parent: "Dashboard",
  path: `${base}${path}`,
  generateLabel: () => words("userManagement.title"),
  environmentRole: "Optional",
});
