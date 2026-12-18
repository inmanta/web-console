import React from "react";
import { Divider, Form, FormGroup, Stack, StackItem } from "@patternfly/react-core";
import {
  ServiceInstanceParams,
  ServiceModel,
  hasAnySetValue,
  invertFilter,
  removeInvertedSelection,
  toggleValueInList,
  words,
} from "@inmanta/web-console-core";
import { uniq } from "@inmanta/web-console-core/Language/collection";
import { AddableTextInput } from "@inmanta/web-console-ui/Components/AddableTextInput";
import {
  ActiveFilterGroup,
  ActiveFilters,
  FilterDrawerPanelContent,
  getFilterActions,
} from "@inmanta/web-console-ui/Components/FilterDrawer";
import { IncludeExcludeSelect } from "@inmanta/web-console-ui/Components/IncludeExcludeSelect";
import { MultiTextSelect } from "@inmanta/web-console-ui/Components/MultiTextSelect";
import { OptionalToggleGroup } from "@inmanta/web-console-ui/Components/OptionalToggleGroup";
import { getIdColumnName } from "../../Presenters";

/** The attribute sets, paired with the label shown to the user. */
const getAttributeSets = (): { value: ServiceInstanceParams.AttributeSet; label: string }[] => [
  {
    value: ServiceInstanceParams.AttributeSet.Active,
    label: words("inventory.filters.attributeSet.active"),
  },
  {
    value: ServiceInstanceParams.AttributeSet.Candidate,
    label: words("inventory.filters.attributeSet.candidate"),
  },
  {
    value: ServiceInstanceParams.AttributeSet.Rollback,
    label: words("inventory.filters.attributeSet.rollback"),
  },
];

const prettyAttributeSet = (value: string): string =>
  getAttributeSets().find((set) => set.value === value)?.label ?? value;

const rawAttributeSet = (label: string): ServiceInstanceParams.AttributeSet =>
  getAttributeSets().find((set) => set.label === label)?.value ??
  (label as ServiceInstanceParams.AttributeSet);

/** The deleted-instance rules, paired with the label and tooltip shown for each option. */
const getDeletedRules = (): {
  value: Exclude<ServiceInstanceParams.DeletedRule, undefined>;
  label: string;
  tooltip: string;
}[] => [
  {
    value: "Include",
    label: words("inventory.filters.deleted.include.label"),
    tooltip: words("inventory.filters.deleted.include.description"),
  },
  {
    value: "Only",
    label: words("inventory.filters.deleted.only.label"),
    tooltip: words("inventory.filters.deleted.only.description"),
  },
];

interface Props {
  filter: ServiceInstanceParams.Filter;
  setFilter: (filter: ServiceInstanceParams.Filter) => void;
  states: string[];
  service: Pick<ServiceModel, "service_identity" | "service_identity_display_name">;
  onClose: () => void;
}

/**
 * The FilterWidgetComponent for the Service Inventory page.
 *
 * Renders the side-panel drawer content with a free-text id/identity filter named after the
 * table's first column, a state multi-select, an attribute-set include/exclude selector and a
 * deleted-instances rule, followed by an active filters chip section.
 *
 * @Props {Props} - Component props.
 *  @prop {ServiceInstanceParams.Filter} filter - Current filter state supplied by the parent.
 *  @prop {(filter: ServiceInstanceParams.Filter) => void} setFilter - Setter to persist filter changes upstream.
 *  @prop {string[]} states - The lifecycle state names offered by the state filter.
 *  @prop {Pick<ServiceModel, "service_identity" | "service_identity_display_name">} service - The service whose identity names the id filter.
 *  @prop {() => void} onClose - Callback executed when the filter drawer should be closed.
 *
 * @returns {React.ReactElement} The rendered filter widget.
 */
export const FilterWidgetComponent: React.FC<Props> = ({
  filter,
  setFilter,
  states,
  service,
  onClose,
}) => {
  const idColumnName = getIdColumnName(
    service.service_identity,
    service.service_identity_display_name
  );
  const idPlaceholder = service.service_identity
    ? words("inventory.filters.idOrIdentity.placeholder")(idColumnName)
    : words("inventory.filters.id.placeholder");
  const { addString, toggleString, removeStringChip, clearStringGroup } = getFilterActions(
    filter,
    setFilter
  );

  // Shows the two attribute-set filters as one include/exclude control: an included set means
  // "not empty", an excluded set ("!label") means "empty".
  const attributeSetSelected = [
    ...(filter.attributeSetNotEmpty ?? []).map((set) => prettyAttributeSet(set)),
    ...(filter.attributeSetEmpty ?? []).map((set) => invertFilter(prettyAttributeSet(set))),
  ];

  const onAttributeSetClick = (selection: string) => {
    const safeSelection = removeInvertedSelection(selection, attributeSetSelected);
    const next = uniq(toggleValueInList(selection, safeSelection));
    const notEmpty = next.filter((entry) => !entry.startsWith("!")).map(rawAttributeSet);
    const empty = next
      .filter((entry) => entry.startsWith("!"))
      .map((entry) => rawAttributeSet(invertFilter(entry)));

    setFilter({
      ...filter,
      attributeSetEmpty: empty.length > 0 ? empty : undefined,
      attributeSetNotEmpty: notEmpty.length > 0 ? notEmpty : undefined,
    });
  };

  const clearAttributeSets = () =>
    setFilter({ ...filter, attributeSetEmpty: undefined, attributeSetNotEmpty: undefined });

  const updateDeleted = (deleted: ServiceInstanceParams.DeletedRule) =>
    setFilter({ ...filter, deleted });

  const hasActiveFilters = hasAnySetValue(filter);

  return (
    <FilterDrawerPanelContent title={words("filters")} onClose={onClose}>
      <Stack hasGutter>
        <Form onSubmit={(e) => e.preventDefault()}>
          <StackItem>
            <AddableTextInput
              label={idColumnName}
              placeholder={idPlaceholder}
              onAdd={(value) => addString("id_or_service_identity", value)}
              type="search"
            />
          </StackItem>

          <StackItem>
            <FormGroup label={words("inventory.filters.state.label")}>
              <MultiTextSelect
                toggleAriaLabel="State"
                options={states.map((state) => ({
                  value: state,
                  children: state,
                  isSelected: (filter.state ?? []).includes(state),
                }))}
                setSelected={(selection) => {
                  if (typeof selection === "string") {
                    toggleString("state", selection);
                  }
                }}
                placeholderText={words("inventory.filters.state.placeholder")}
                selected={filter.state ?? []}
              />
            </FormGroup>
          </StackItem>

          <StackItem>
            <FormGroup label={words("inventory.filters.attributeSet.label")}>
              <IncludeExcludeSelect
                label={words("inventory.filters.attributeSet.activeLabel")}
                placeholder={words("inventory.filters.attributeSet.placeholder")}
                selected={attributeSetSelected}
                options={getAttributeSets().map((set) => set.label)}
                onOptionClick={onAttributeSetClick}
              />
            </FormGroup>
          </StackItem>

          <StackItem>
            <FormGroup label={words("inventory.filters.deleted.label")}>
              <OptionalToggleGroup
                selected={filter.deleted ? [filter.deleted] : []}
                onChange={(next) => updateDeleted(next[0] as ServiceInstanceParams.DeletedRule)}
                options={getDeletedRules().map((rule) => ({
                  value: rule.value,
                  buttonId: `deleted-${rule.value.toLowerCase()}`,
                  label: rule.label,
                  tooltip: rule.tooltip,
                }))}
              />
            </FormGroup>
          </StackItem>
        </Form>

        <Divider />

        <ActiveFilters hasActiveFilters={hasActiveFilters} onClear={() => setFilter({})}>
          {(filter.id_or_service_identity?.length ?? 0) > 0 && (
            <StackItem>
              <ActiveFilterGroup
                title={idColumnName}
                values={filter.id_or_service_identity}
                onRemove={(value) => removeStringChip("id_or_service_identity", value)}
                onRemoveGroup={() => clearStringGroup("id_or_service_identity")}
              />
            </StackItem>
          )}
          {(filter.state?.length ?? 0) > 0 && (
            <StackItem>
              <ActiveFilterGroup
                title={words("inventory.filters.state.label")}
                values={filter.state}
                onRemove={(value) => removeStringChip("state", value)}
                onRemoveGroup={() => clearStringGroup("state")}
              />
            </StackItem>
          )}
          {attributeSetSelected.length > 0 && (
            <StackItem>
              <ActiveFilterGroup
                title={words("inventory.filters.attributeSet.activeLabel")}
                values={attributeSetSelected}
                onRemove={onAttributeSetClick}
                onRemoveGroup={clearAttributeSets}
              />
            </StackItem>
          )}
          {filter.deleted && (
            <StackItem>
              <ActiveFilterGroup
                title={words("inventory.filters.deleted.label")}
                values={[filter.deleted]}
                onRemove={() => updateDeleted(undefined)}
                onRemoveGroup={() => updateDeleted(undefined)}
              />
            </StackItem>
          )}
        </ActiveFilters>
      </Stack>
    </FilterDrawerPanelContent>
  );
};
