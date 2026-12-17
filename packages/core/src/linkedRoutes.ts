/**
 * The routes of other features that this package names, for links or as a parent page. A package
 * can't import another feature, so it declares those routes itself, with the same params as the
 * feature that owns them. `yarn tsc` checks them against the owner's declaration
 * (scripts/check-linked-routes.js).
 */
export {};

declare module "@inmanta/web-console-core/Domain/Route" {
  interface RouteRegistry {
    Catalog: undefined; // lsm
    CompileDetails: { id: string }; // orchestration-engine
    CreateInstance: { service: string }; // lsm
    Dashboard: undefined; // environment
    DesiredStateResourceDetails: { version: string; resourceId: string }; // orchestration-engine
    Diagnose: { service: string; instanceId: string }; // lsm
    Events: { service: string; instanceId: string }; // lsm
    InstanceDetails: { service: string; instanceDisplayName: string; instanceId: string }; // lsm
    Inventory: { service: string }; // lsm
    ResourceDetails: { resourceId: string }; // resource-manager
  }
}
