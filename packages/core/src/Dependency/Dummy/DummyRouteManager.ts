import { RouteManager } from "@inmanta/web-console-core";

export function DummyRouteManager(): RouteManager {
  const notImplemented = (): never => {
    throw new Error("Method not implemented.");
  };

  return {
    getCrumbs: notImplemented,
    has: notImplemented,
    getRoute: notImplemented,
    getUrlForApiUri: notImplemented,
    useUrl: notImplemented,
    isBaseUrlDefined: notImplemented,
    getRouteMatchFromUrl: notImplemented,
    getLineageFromRoute: notImplemented,
    getRelatedUrlWithoutParams: notImplemented,
    getUrl: notImplemented,
    getRoutes: notImplemented,
    getParamsFromUrl: notImplemented,
  };
}
