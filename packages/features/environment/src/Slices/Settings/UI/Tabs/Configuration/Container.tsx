import React from "react";
import {
  Bullseye,
  Button,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  Sidebar,
  SidebarContent,
  SidebarPanel,
  Stack,
} from "@patternfly/react-core";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { useUrlStateWithFilter } from "@inmanta/web-console-core/Common";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { CategoryCard, FilterPanel, UnsavedChangesBar } from "./Components";
import {
  getDraftValues,
  getMatchingSettings,
  getOrderedCategories,
  getSettingValidationError,
  isModified,
} from "./helpers";
import { SettingsFilter } from "./types";

interface Props {
  infos: EnvironmentSettings.SectionnedInputInfo;
  unsavedInfos: EnvironmentSettings.InputInfo[];
  isSaving: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

/**
 * The layout of the Configuration tab: a filter panel next to one card per settings category,
 * and a bar at the bottom while there are unsaved changes.
 *
 * @props {Props} props - The props of the component.
 *  @prop {SectionnedInputInfo} infos - The environment settings, grouped by category.
 *  @prop {InputInfo[]} unsavedInfos - The settings with an unsaved change.
 *  @prop {boolean} isSaving - Whether the unsaved changes are being saved, which disables editing.
 *  @prop {function} onDiscard - Sets every draft value back to its saved value.
 *  @prop {function} onSave - Saves the unsaved changes.
 * @returns {React.FC<Props>} The filter panel, the category cards and the unsaved changes bar.
 */
export const Container: React.FC<Props> = ({
  infos,
  unsavedInfos,
  isSaving,
  onDiscard,
  onSave,
}) => {
  const [filter, setFilter] = useUrlStateWithFilter<SettingsFilter>({ route: "Settings" });
  const search = filter.search ?? "";
  const shownSettings = filter.shownSettings ?? "all";
  const selectedCategory = filter.category;

  const categories = getOrderedCategories(Object.keys(infos));
  const allSettings = Object.values(infos).flat();
  const draftValues = getDraftValues(allSettings);
  const matchingSettings = getMatchingSettings(infos, search, shownSettings);
  const isFiltered = search !== "" || shownSettings !== "all" || selectedCategory !== undefined;
  const shownCategories = categories.filter(
    (category) =>
      (selectedCategory === undefined || category === selectedCategory) &&
      matchingSettings[category].length > 0
  );
  const hasInvalidValues =
    unsavedInfos.some((info) => getSettingValidationError(info, draftValues) !== null) ||
    allSettings.some((info) => info.type === "dict" && info.editError !== null);
  const modifiedSettingCount = allSettings.filter(isModified).length;
  const hasNoModifiedSettings = shownSettings === "modified" && modifiedSettingCount === 0;

  return (
    <>
      <Sidebar hasGutter>
        <SidebarPanel variant="sticky">
          <FilterPanel
            filter={filter}
            setFilter={setFilter}
            categories={categories}
            matchingSettings={matchingSettings}
            settingCount={allSettings.length}
            modifiedSettingCount={modifiedSettingCount}
          />
        </SidebarPanel>
        {/* PatternFly aligns the content to the top from md up, which would keep the empty state from centering. */}
        <SidebarContent style={{ alignSelf: "stretch" }}>
          {shownCategories.length > 0 && (
            <Stack hasGutter>
              {shownCategories.map((category) => (
                <CategoryCard
                  key={category}
                  category={category}
                  infos={matchingSettings[category]}
                  draftValues={draftValues}
                  isSaving={isSaving}
                />
              ))}
            </Stack>
          )}
          {shownCategories.length === 0 && (
            <Bullseye>
              {hasNoModifiedSettings && (
                <EmptyState
                  headingLevel="h2"
                  titleText={words("settings.configuration.empty.modified.title")}
                >
                  <EmptyStateBody>
                    {words("settings.configuration.empty.modified.message")}
                  </EmptyStateBody>
                  <EmptyStateFooter>
                    <EmptyStateActions>
                      <Button
                        variant="link"
                        onClick={() => setFilter({ ...filter, shownSettings: undefined })}
                      >
                        {words("settings.configuration.empty.modified.showAll")}
                      </Button>
                    </EmptyStateActions>
                  </EmptyStateFooter>
                </EmptyState>
              )}
              {!hasNoModifiedSettings && (
                <EmptyView
                  message={words("settings.configuration.empty")}
                  onResetFilters={isFiltered ? () => setFilter({}) : undefined}
                />
              )}
            </Bullseye>
          )}
        </SidebarContent>
      </Sidebar>
      {unsavedInfos.length > 0 && (
        <UnsavedChangesBar
          unsavedInfos={unsavedInfos}
          hasInvalidValues={hasInvalidValues}
          isSaving={isSaving}
          onDiscard={onDiscard}
          onSave={onSave}
        />
      )}
    </>
  );
};
