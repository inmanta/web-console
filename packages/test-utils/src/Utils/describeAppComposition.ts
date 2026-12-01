import { FeatureModule } from "@inmanta/web-console-core/Contracts/FeatureModule";
import { RouteFactory } from "@inmanta/web-console-core/Domain/Route";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";

/**
 * The checks every app's composition has to pass, for the app tests: its features and their
 * routes and navigation fit together.
 */
export const describeAppComposition = ({
  features,
  routes,
}: {
  features: FeatureModule[];
  routes: RouteFactory[];
}): void => {
  describe("app composition", () => {
    test("GIVEN the features of the app THEN every feature has a unique id", () => {
      const ids = features.map(({ id }) => id);

      expect(new Set(ids).size).toEqual(ids.length);
    });

    test("GIVEN the routes of the features THEN they build a route table", () => {
      expect(PrimaryRouteManager("", routes).getRoutes()).toHaveLength(routes.length);
    });

    test("GIVEN the navigation of the features THEN every entry links to a route of the app", () => {
      const routeManager = PrimaryRouteManager("", routes);
      const kinds = features.flatMap(({ navigation = [] }) => navigation.map(({ kind }) => kind));

      expect(kinds.filter((kind) => !routeManager.has(kind))).toEqual([]);
    });
  });
};
