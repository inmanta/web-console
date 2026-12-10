import { words } from "@inmanta/web-console-core";
import { EnvironmentSettings } from "@inmanta/web-console-test-utils";
import { applyDefinitionOverrides } from "./definitionOverrides";

describe("applyDefinitionOverrides", () => {
  const { definition } = EnvironmentSettings.base;

  it("adds the title of a known setting", () => {
    expect(applyDefinitionOverrides(definition).auto_deploy.annotations).toEqual({
      web_title: words("settings.configuration.setting.auto_deploy"),
    });
  });

  it("keeps a title the server sends", () => {
    const withServerTitle = {
      ...definition,
      auto_deploy: { ...definition.auto_deploy, annotations: { web_title: "From the server" } },
    };

    expect(applyDefinitionOverrides(withServerTitle).auto_deploy.annotations).toEqual({
      web_title: "From the server",
    });
  });

  it("leaves a setting without overrides as the server sent it", () => {
    expect(applyDefinitionOverrides(definition).push_on_auto_deploy).toBe(
      definition.push_on_auto_deploy
    );
  });
});
