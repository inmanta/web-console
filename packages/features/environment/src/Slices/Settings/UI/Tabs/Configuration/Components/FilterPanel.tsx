import React from "react";
import {
  Content,
  Flex,
  FlexItem,
  SearchInput,
  SimpleList,
  SimpleListItem,
  Stack,
  ToggleGroup,
  ToggleGroupItem,
} from "@patternfly/react-core";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { getCategoryTitle } from "../helpers";
import { SettingsFilter } from "../types";

interface Props {
  filter: SettingsFilter;
  setFilter: (filter: SettingsFilter) => void;
  categories: string[];
  matchingSettings: EnvironmentSettings.SectionnedInputInfo;
  settingCount: number;
  modifiedSettingCount: number;
}

/**
 * The filters of the Configuration tab: a search box, an All / Modified toggle and a category
 * list with the number of matching settings in each category.
 *
 * @props {Props} props - The props of the component.
 *  @prop {SettingsFilter} filter - The current filter.
 *  @prop {function} setFilter - Replaces the filter.
 *  @prop {string[]} categories - The settings categories, in the order to list them.
 *  @prop {SectionnedInputInfo} matchingSettings - The settings of each category that match the
 *    search and the All / Modified toggle.
 *  @prop {number} settingCount - The number of settings, shown on the All toggle.
 *  @prop {number} modifiedSettingCount - The number of settings whose saved value differs from
 *    the default or that have an unsaved change, shown on the Modified toggle.
 * @returns {React.FC<Props>} The filter panel.
 */
export const FilterPanel: React.FC<Props> = ({
  filter,
  setFilter,
  categories,
  matchingSettings,
  settingCount,
  modifiedSettingCount,
}) => {
  const shownSettings = filter.shownSettings ?? "all";
  const matchingSettingCount = Object.values(matchingSettings).flat().length;

  return (
    <Stack hasGutter>
      <SearchInput
        aria-label={words("settings.configuration.search")}
        placeholder={words("settings.configuration.search")}
        value={filter.search ?? ""}
        onChange={(_event, value) => setFilter({ ...filter, search: value || undefined })}
        onClear={() => setFilter({ ...filter, search: undefined })}
      />
      <ToggleGroup isFill aria-label={words("settings.configuration.shownSettings")}>
        <ToggleGroupItem
          buttonId="shownSettings-all"
          text={words("settings.configuration.shownSettings.all")(settingCount)}
          isSelected={shownSettings === "all"}
          onChange={() => setFilter({ ...filter, shownSettings: undefined })}
        />
        <ToggleGroupItem
          buttonId="shownSettings-modified"
          text={words("settings.configuration.shownSettings.modified")(modifiedSettingCount)}
          isSelected={shownSettings === "modified"}
          onChange={() => setFilter({ ...filter, shownSettings: "modified" })}
        />
      </ToggleGroup>
      <SimpleList aria-label={words("settings.configuration.categories")} isControlled={false}>
        <SimpleListItem
          isActive={filter.category === undefined}
          componentProps={{ "aria-current": filter.category === undefined }}
          onClick={() => setFilter({ ...filter, category: undefined })}
        >
          {renderCategoryItem(words("settings.configuration.categories.all"), matchingSettingCount)}
        </SimpleListItem>
        {categories.map((category) => (
          <SimpleListItem
            key={category}
            isActive={filter.category === category}
            componentProps={{ "aria-current": filter.category === category }}
            onClick={() => setFilter({ ...filter, category })}
          >
            {renderCategoryItem(getCategoryTitle(category), matchingSettings[category].length)}
          </SimpleListItem>
        ))}
      </SimpleList>
    </Stack>
  );
};

/**
 * Renders a category list item: its title, with the number of matching settings on the right.
 */
const renderCategoryItem = (title: string, count: number): React.ReactNode => (
  <Flex justifyContent={{ default: "justifyContentSpaceBetween" }} flexWrap={{ default: "nowrap" }}>
    <FlexItem>{title}</FlexItem>
    <FlexItem>
      <Content component="small">{count}</Content>
    </FlexItem>
  </Flex>
);
