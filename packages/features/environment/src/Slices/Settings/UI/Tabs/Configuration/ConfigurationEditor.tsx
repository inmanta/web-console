import React, { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import {
  GetEnvironmentPreviewKey,
  getEnvironmentSettingsKey,
  useResetEnvironmentSetting,
  useUpdateEnvironmentSetting,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { Container } from "./Container";
import { InputInfoCreator } from "./InputInfoCreator";
import { applyDefinitionOverrides } from "./definitionOverrides";
import { getSettingLabel, getUnsavedValues } from "./helpers";

interface Props {
  settings: EnvironmentSettings.EnvironmentSettings;
  onUnsavedChangeCountChange: (count: number) => void;
}

/**
 * The editor of the Configuration tab: holds the draft and saves it. The draft only keeps the
 * unsaved values, the ones that differ from the saved values, so a value the server returns as
 * saved leaves the draft. A setting that saved without errors leaves the draft too. The settings
 * are refetched once after all changes are saved, not after each one.
 *
 * @props {Props} props - The props of the component.
 *  @prop {EnvironmentSettings} settings - The saved settings and their definitions, which get the
 *    annotations of the known settings added.
 *  @prop {function} onUnsavedChangeCountChange - Called with the number of unsaved changes when
 *    it changes, and with 0 when the tab closes.
 * @returns {React.FC<Props>} The Configuration tab content.
 */
export const ConfigurationEditor: React.FC<Props> = ({
  settings: { settings, definition: serverDefinition },
  onUnsavedChangeCountChange,
}) => {
  const definition = useMemo(() => applyDefinitionOverrides(serverDefinition), [serverDefinition]);
  const [unsavedValues, setUnsavedValues] = useState<EnvironmentSettings.ValuesMap>({});
  const [dictEditErrors, setDictEditErrors] = useState<
    Record<string, EnvironmentSettings.DictEditError>
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const { notifySuccess, notifyError } = useAppAlert();
  const queryClient = useQueryClient();
  const updateSetting = useUpdateEnvironmentSetting({ refetchOnSuccess: false });
  const resetSetting = useResetEnvironmentSetting({ refetchOnSuccess: false });

  useEffect(() => {
    setUnsavedValues((current) => getUnsavedValues(current, settings, definition));
  }, [settings, definition]);

  const setDraftValues = (values: EnvironmentSettings.ValuesMap) =>
    setUnsavedValues(getUnsavedValues(values, settings, definition));

  const setDictEditError = (name: string, editError: EnvironmentSettings.DictEditError | null) =>
    setDictEditErrors((current) => {
      if ((current[name] ?? null) === editError) {
        return current;
      }

      const others = Object.fromEntries(
        Object.entries(current).filter(([otherName]) => otherName !== name)
      );

      return editError === null ? others : { ...others, [name]: editError };
    });

  const infos = new InputInfoCreator(setDraftValues, dictEditErrors, setDictEditError).create(
    settings,
    definition,
    {
      ...settings,
      ...unsavedValues,
    }
  );
  const unsavedInfos = Object.values(infos)
    .flat()
    .filter((info) => info.hasUnsavedChange);
  const unsavedChangeCount = unsavedInfos.length;

  useEffect(() => {
    onUnsavedChangeCountChange(unsavedChangeCount);

    return () => onUnsavedChangeCountChange(0);
  }, [unsavedChangeCount, onUnsavedChangeCountChange]);

  const saveSetting = (info: EnvironmentSettings.InputInfo): Promise<void> =>
    isEqual(info.value, info.default)
      ? resetSetting.mutateAsync(info.name)
      : updateSetting.mutateAsync({ id: info.name, value: info.value });

  const saveChanges = async () => {
    setIsSaving(true);
    const failures: string[] = [];
    const savedNames: string[] = [];

    const results = await Promise.allSettled(unsavedInfos.map(saveSetting));

    results.forEach((result, index) => {
      const info = unsavedInfos[index];

      if (result.status === "fulfilled") {
        savedNames.push(info.name);

        return;
      }

      failures.push(
        words("settings.configuration.saveFailure")(
          getSettingLabel(info),
          result.reason instanceof Error ? result.reason.message : String(result.reason)
        )
      );
    });

    await Promise.all([
      queryClient.refetchQueries({ queryKey: getEnvironmentSettingsKey.root() }),
      queryClient.refetchQueries({ queryKey: GetEnvironmentPreviewKey.root() }),
    ]);
    // The server can store a value in another form, such as " 600" as "600", so a saved setting
    // leaves the draft even when its value differs from the stored one.
    setUnsavedValues((current) =>
      Object.fromEntries(Object.entries(current).filter(([name]) => !savedNames.includes(name)))
    );
    setIsSaving(false);

    if (savedNames.length > 0) {
      notifySuccess({ title: words("settings.configuration.saved")(savedNames.length) });
    }

    if (failures.length > 0) {
      notifyError({ title: words("settings.update.failed"), message: failures.join("\n") });
    }
  };

  return (
    <Container
      infos={infos}
      unsavedInfos={unsavedInfos}
      isSaving={isSaving}
      onDiscard={() => setUnsavedValues({})}
      onSave={saveChanges}
    />
  );
};
