import {
  ExtensionPointRegistry,
  isLinkActionVisible,
  OrchestratorProvider,
} from "@inmanta/web-console-core";
import { defaultAuthContext } from "@inmanta/web-console-core/Auth";
import { MockOrchestratorProvider } from "@inmanta/web-console-test-utils";
import { composerFeature } from ".";

/**
 * Returns the ids of the links the composer contributes to an extension point that are visible
 * with the given license.
 */
const visibleIds = (point: keyof ExtensionPointRegistry, composerEnabled: boolean): string[] => {
  const orchestratorProvider: OrchestratorProvider = new MockOrchestratorProvider();
  orchestratorProvider.isComposerEnabled = () => composerEnabled;

  return (composerFeature.contributions?.[point] ?? [])
    .filter((action) => isLinkActionVisible(action, orchestratorProvider, defaultAuthContext))
    .map(({ id }) => id);
};

describe("composerFeature contributions", () => {
  it("offers the composer on the inventory only when the license includes it", () => {
    expect(visibleIds("inventory.addInstance.actions", true)).toEqual([
      "add-instance-composer-button",
    ]);
    expect(visibleIds("inventory.row.actions", true)).toEqual(["edit-composer", "show-composer"]);

    expect(visibleIds("inventory.addInstance.actions", false)).toEqual([]);
    expect(visibleIds("inventory.row.actions", false)).toEqual([]);
  });

  it("offers the composer on the instance details only when the license includes it", () => {
    expect(visibleIds("instance.actions", true)).toEqual(["edit-composer", "show-composer"]);
    expect(visibleIds("instance.actions", false)).toEqual([]);
  });

  it("disables editing but not the read-only view when the instance can't be updated", () => {
    const [editInComposer, showInComposer] =
      composerFeature.contributions?.["instance.actions"] ?? [];
    const context = { service: "service", instanceId: "instanceId" };

    expect(editInComposer.isDisabled?.({ ...context, editDisabled: true })).toBe(true);
    expect(editInComposer.isDisabled?.({ ...context, editDisabled: false })).toBe(false);
    expect(showInComposer.isDisabled?.({ ...context, editDisabled: true }) ?? false).toBe(false);
    expect(showInComposer.isDisabled?.({ ...context, editDisabled: false }) ?? false).toBe(false);
  });
});
