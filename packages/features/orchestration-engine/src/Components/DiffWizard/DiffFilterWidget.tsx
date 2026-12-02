import React from "react";
import {
  Content,
  Divider,
  Form,
  FormGroup,
  FormGroupLabelHelp,
  Popover,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import { Diff, hasAnySetValue, words } from "@inmanta/web-console-core";
import { AddableTextInput } from "@inmanta/web-console-ui/Components/AddableTextInput";
import {
  ActiveFilterGroup,
  ActiveFilters,
  FilterDrawerPanelContent,
  getFilterActions,
} from "@inmanta/web-console-ui/Components/FilterDrawer";
import { MultiTextSelect } from "@inmanta/web-console-ui/Components/MultiTextSelect";
import { DiffStatusLetterLabel } from "./DiffStatusLetterLabel";
import { DiffFilter, DiffFilterIdKey, RESOURCE_LIST_STATUS_ORDER } from "./types";

interface Props {
  filter: DiffFilter;
  setFilter: (filter: DiffFilter) => void;
  statusCounts: Map<Diff.Status, number> | undefined;
  onClose: () => void;
}

/**
 * Gets the resource id filter fields of the drawer, in the order it shows them, with the texts of
 * each field.
 */
const getIdFields = (): {
  key: DiffFilterIdKey;
  label: string;
  placeholder: string;
  hint: string;
}[] => [
  {
    key: "type",
    label: words("type"),
    placeholder: words("resources.filters.resource.type.placeholder"),
    hint: words("resources.filters.resource.type.hint"),
  },
  {
    key: "agent",
    label: words("resources.filters.resource.agent.label"),
    placeholder: words("resources.filters.resource.agent.textPlaceholder"),
    hint: words("resources.filters.resource.agent.hint"),
  },
  {
    key: "value",
    label: words("value"),
    placeholder: words("resources.filters.resource.value.placeholder"),
    hint: words("resources.filters.resource.value.hint"),
  },
];

/**
 * Gets the display text of a status chip in the active filters, like the status option.
 */
const getStatusChipText = (value: string): string => {
  const status = RESOURCE_LIST_STATUS_ORDER.find((candidate) => candidate === value);

  return status ? words(`desiredState.compare.status.${status}`) : value;
};

/**
 * The filter drawer panel of a diff: a multi select of the statuses with their letter labels and
 * number of resources, the resource id filters, and the active filters. A changed status sets
 * disregardDefault, so the default statuses don't come back once they were deselected; Reset to
 * default brings them back.
 *
 * @props {Props} props - The component props
 *  @prop {DiffFilter} filter - The filter, with the default statuses filled in
 *  @prop {(filter: DiffFilter) => void} setFilter - Stores the new filter
 *  @prop {Map<Diff.Status, number> | undefined} statusCounts - The number of resources of the diff per status; undefined while the diff loads, which leaves the counts out
 *  @prop {() => void} onClose - Closes the drawer
 *
 * @returns {React.FC<Props>} The filter drawer panel
 */
export const DiffFilterWidget: React.FC<Props> = ({ filter, setFilter, statusCounts, onClose }) => {
  const { toggleString, addString, removeStringChip, clearStringGroup } = getFilterActions(
    filter,
    setFilter
  );
  const selectedStatuses = filter.status ?? [];
  const idFields = getIdFields();

  return (
    <FilterDrawerPanelContent title={words("filters")} onClose={onClose}>
      <Stack hasGutter>
        <Form onSubmit={(event) => event.preventDefault()}>
          <FormGroup
            label={words("status")}
            labelHelp={
              <Popover
                bodyContent={
                  <Content component="p">
                    {words("desiredState.compare.filters.status.hint")}
                  </Content>
                }
                position="right"
              >
                <FormGroupLabelHelp aria-label={`help-${words("status")}`} />
              </Popover>
            }
          >
            <MultiTextSelect
              toggleAriaLabel={words("status")}
              options={RESOURCE_LIST_STATUS_ORDER.map((status) => ({
                value: status,
                icon: <DiffStatusLetterLabel status={status} />,
                children: words(`desiredState.compare.status.${status}`),
                description: statusCounts
                  ? words("desiredState.compare.filters.status.resourceCount")(
                      statusCounts.get(status) ?? 0
                    )
                  : undefined,
                isSelected: selectedStatuses.includes(status),
              }))}
              setSelected={(selection) => {
                if (typeof selection === "string") {
                  toggleString("status", selection, { disregardDefault: true });
                }
              }}
              placeholderText={words("desiredState.filters.status.placeholder")}
              selected={selectedStatuses}
            />
          </FormGroup>
          {idFields.map(({ key, label, placeholder, hint }) => (
            <AddableTextInput
              key={key}
              label={label}
              placeholder={placeholder}
              hint={hint}
              onAdd={(value) => addString(key, value)}
            />
          ))}
        </Form>

        <Divider />

        <ActiveFilters
          hasActiveFilters={hasAnySetValue(filter)}
          onClear={() => setFilter({})}
          clearLabel={words("resources.filters.active.resetToDefault")}
        >
          {selectedStatuses.length > 0 && (
            <StackItem>
              <ActiveFilterGroup
                title={words("status")}
                values={selectedStatuses}
                renderValue={getStatusChipText}
                onRemove={(status) =>
                  removeStringChip("status", status, { disregardDefault: true })
                }
                onRemoveGroup={() => clearStringGroup("status", { disregardDefault: true })}
              />
            </StackItem>
          )}
          {idFields.map(({ key, label }) =>
            (filter[key]?.length ?? 0) > 0 ? (
              <StackItem key={key}>
                <ActiveFilterGroup
                  title={label}
                  values={filter[key]}
                  onRemove={(value) => removeStringChip(key, value)}
                  onRemoveGroup={() => clearStringGroup(key)}
                />
              </StackItem>
            ) : null
          )}
        </ActiveFilters>
      </Stack>
    </FilterDrawerPanelContent>
  );
};
