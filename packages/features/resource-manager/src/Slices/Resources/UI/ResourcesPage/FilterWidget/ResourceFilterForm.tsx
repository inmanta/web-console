import { useMemo, useState } from "react";
import { FormGroup, Stack, StackItem, Title } from "@patternfly/react-core";
import { Resource, words } from "@inmanta/web-console-core";
import { useDebounce } from "@inmanta/web-console-core/Common/useDebounce";
import { useGetAgents } from "@inmanta/web-console-core/Queries/Slices/Agents";
import {
  AddableSelectInput,
  AddableSelectOption,
} from "@inmanta/web-console-feature-resource-manager/Slices/Resources/UI/ResourcesPage/Components/AddableSelectInput";
import { AddableTextInput } from "@inmanta/web-console-ui/Components/AddableTextInput";
import { excludeIcons, includeIcons } from "@inmanta/web-console-ui/Components/IncludeExcludeIcons";
import { OptionalToggleGroup } from "@inmanta/web-console-ui/Components/OptionalToggleGroup";
import {
  getResourceIdFilterFields,
  ResourceIdFilterField,
  ResourceIdFilterKey,
} from "@inmanta/web-console-ui/Utils/ResourceIdFilterFields";

export interface ResourceFilterFormProps {
  onAddResourceIdFilter: (key: ResourceIdFilterKey, value: string) => void;
  onChangeStatus: (statuses: string[]) => void;
  filter: Resource.Filter;
}

/**
 * The ResourceFilterForm component.
 *
 * Collects free-form resource identifiers (type, value, agent) and forwards them to the filter state.
 * The agent field is a select of the known agents, which the user can switch to a free-text input.
 *
 * @Props {ResourceFilterFormProps} - Component props.
 *  @prop {(key: ResourceIdFilterKey, value: string) => void} onAddResourceIdFilter - Callback when a type, value or agent is added.
 *  @prop {(statuses: string[]) => void} onChangeStatus - Callback when the purged toggle changes.
 *  @prop {Resource.Filter} filter - Current filter state supplied by the parent.
 * @returns {React.ReactElement} The rendered resource filter form.
 */
export const ResourceFilterForm: React.FC<ResourceFilterFormProps> = ({
  onAddResourceIdFilter,
  onChangeStatus,
  filter,
}) => {
  const [agentSearch, setAgentSearch] = useState("");
  const [inputMode, setInputMode] = useState<"select" | "text">("select");
  const debouncedSearch = useDebounce(agentSearch, 500);

  const { data, hasNextPage, isFetchingNextPage, isLoading, fetchNextPage } =
    useGetAgents().useInfiniteScroll({
      pageSize: { kind: "PageSize", value: "20" },
      filter: debouncedSearch ? { name: [debouncedSearch] } : undefined,
    });

  const agentOptions = useMemo<AddableSelectOption[]>(() => {
    if (!data?.pages) {
      return [];
    }

    return data.pages.flatMap((page) =>
      page.data.map((agent) => ({
        value: agent.name,
        label: agent.name,
      }))
    );
  }, [data]);

  const renderAgentInput = ({ label, placeholder, hint }: ResourceIdFilterField) => {
    const onAdd = (agent: string) => onAddResourceIdFilter("agent", agent);

    if (inputMode === "text") {
      return (
        <AddableTextInput
          label={label}
          placeholder={placeholder}
          hint={hint}
          onAdd={onAdd}
          onToggleInputMode={() => setInputMode("select")}
          toggleLabel={words("resources.filters.resource.agent.textInfoLabel")}
        />
      );
    }

    return (
      <AddableSelectInput
        label={label}
        placeholder={words("resources.filters.resource.agent.selectPlaceholder")}
        hint={hint}
        onAdd={onAdd}
        options={agentOptions.filter((option) => !filter.agent?.includes(option.value))}
        onFilter={setAgentSearch}
        onReachEnd={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        isLoading={isLoading || isFetchingNextPage}
        onToggleInputMode={() => setInputMode("text")}
        toggleLabel={words("resources.filters.resource.agent.selectInfoLabel")}
        loadingLabel={words("resources.filters.resource.agent.loading")}
        emptyLabel={words("agents.empty.message")}
      />
    );
  };

  return (
    <>
      <Stack hasGutter style={{ padding: "1rem 0" }}>
        <StackItem>
          <Title headingLevel="h3" size="md">
            {words("resourceId")}
          </Title>
        </StackItem>
        {getResourceIdFilterFields().map((field) => (
          <StackItem key={field.key}>
            {field.key === "agent" ? (
              renderAgentInput(field)
            ) : (
              <AddableTextInput
                label={field.label}
                placeholder={field.placeholder}
                hint={field.hint}
                onAdd={(value) => onAddResourceIdFilter(field.key, value)}
              />
            )}
          </StackItem>
        ))}
      </Stack>

      <Stack hasGutter style={{ padding: "1rem 0" }}>
        <StackItem>
          <Title headingLevel="h3" size="md">
            {words("resources.filters.desiredState.sectionTitle")}
          </Title>
        </StackItem>
        <StackItem>
          <FormGroup label={words("resources.filters.desiredState.purged")}>
            <OptionalToggleGroup
              selected={filter.status ?? []}
              onChange={onChangeStatus}
              options={[
                {
                  value: "purged",
                  buttonId: "purged-include",
                  icon: includeIcons,
                  ariaLabel: `${words("include")} ${words("resources.filters.desiredState.purged")}`,
                },
                {
                  value: "!purged",
                  buttonId: "purged-exclude",
                  icon: excludeIcons,
                  ariaLabel: `${words("exclude")} ${words("resources.filters.desiredState.purged")}`,
                },
              ]}
            />
          </FormGroup>
        </StackItem>
      </Stack>
    </>
  );
};
