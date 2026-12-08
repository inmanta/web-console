import { Route, words } from "@inmanta/web-console-core";

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    NotificationCenter: undefined;
  }
}

export const path = "/notificationcenter";

export const route = (base: string): Route<"NotificationCenter"> => ({
  kind: "NotificationCenter",
  parent: "Dashboard",
  path: `${base}${path}`,
  generateLabel: () => words("notification.center.title"),
  environmentRole: "Required",
});
