import React from "react";
import { StackItem } from "@patternfly/react-core";
import { hasAnySetValue, Resource, words } from "@inmanta/web-console-core";
import { ActiveFilterGroup, ActiveFilters } from "@inmanta/web-console-ui/Components/FilterDrawer";
import {
  getResourceIdFilterFields,
  ResourceIdFilterKey,
} from "@inmanta/web-console-ui/Utils/ResourceIdFilterFields";

export interface ActiveFiltersSectionProps {
  filter: Resource.FilterWithDefaultHandling;
  onResetFilters: () => void;
  removeResourceIdChip: (key: ResourceIdFilterKey, value: string) => void;
  clearResourceIdFilters: (key: ResourceIdFilterKey) => void;
  removeStatusChip: (id: string) => void;
  clearStatusFilters: () => void;
  removeServiceEntityChip: (entity: string) => void;
  clearServiceEntities: () => void;
  removeServiceInstanceChip: (id: string) => void;
  clearServiceInstances: () => void;
  removeIncludeOwned: () => void;
}

/**
 * The ActiveFiltersSection component.
 *
 * This component is responsible of displaying the currently applied filters
 * and allows removal of individual chips or whole categories.
 *
 * @Props {ActiveFiltersSectionProps} - Component props.
 *  @prop {Resource.Filter} filter - Current filter state used to determine the active chips.
 *  @prop {() => void} onResetFilters - Resets all filters back to the default !orphaned state.
 *  @prop {(key: ResourceIdFilterKey, value: string) => void} removeResourceIdChip - Removes a single type, value or agent chip.
 *  @prop {(key: ResourceIdFilterKey) => void} clearResourceIdFilters - Clears the entire set of type, value or agent filters.
 *  @prop {(id: string) => void} removeStatusChip - Removes a single status chip.
 *  @prop {() => void} clearStatusFilters - Clears the entire set of status filters.
 *  @prop {(entity: string) => void} removeServiceEntityChip - Removes a single service entity chip.
 *  @prop {() => void} clearServiceEntities - Clears the entire set of service entity filters.
 *  @prop {(id: string) => void} removeServiceInstanceChip - Removes a single service instance chip (by id).
 *  @prop {() => void} clearServiceInstances - Clears the entire set of service instance filters.
 *  @prop {() => void} removeIncludeOwned - Clears the include-owned scope.
 *
 * @returns {React.ReactElement} The rendered active filters panel.
 */
export const ActiveFiltersSection: React.FC<ActiveFiltersSectionProps> = ({
  filter,
  onResetFilters,
  removeResourceIdChip,
  clearResourceIdFilters,
  removeStatusChip,
  clearStatusFilters,
  removeServiceEntityChip,
  clearServiceEntities,
  removeServiceInstanceChip,
  clearServiceInstances,
  removeIncludeOwned,
}) => {
  const { disregardDefault: _disregardDefault, ...filterValues } = filter;
  const hasActiveFilters = hasAnySetValue(filterValues);

  return (
    <ActiveFilters
      hasActiveFilters={hasActiveFilters}
      onClear={onResetFilters}
      emptyStateBody={words("resources.filters.active.empty.body")}
    >
      {getResourceIdFilterFields().map(({ key, label }) =>
        (filter[key]?.length ?? 0) > 0 ? (
          <StackItem key={key}>
            <ActiveFilterGroup
              title={label}
              values={filter[key]}
              onRemove={(value) => removeResourceIdChip(key, value)}
              onRemoveGroup={() => clearResourceIdFilters(key)}
            />
          </StackItem>
        ) : null
      )}
      {filter.status && filter.status.length > 0 && (
        <StackItem>
          <ActiveFilterGroup
            title={words("status")}
            values={filter.status}
            onRemove={removeStatusChip}
            onRemoveGroup={clearStatusFilters}
          />
        </StackItem>
      )}
      {filter.serviceEntity && filter.serviceEntity.length > 0 && (
        <StackItem>
          <ActiveFilterGroup
            title={words("resources.filters.service.entity.label")}
            values={filter.serviceEntity}
            onRemove={removeServiceEntityChip}
            onRemoveGroup={clearServiceEntities}
          />
        </StackItem>
      )}
      {filter.serviceInstance && filter.serviceInstance.length > 0 && (
        <StackItem>
          <ActiveFilterGroup
            title={words("resources.filters.service.instance.label")}
            values={filter.serviceInstance}
            onRemove={removeServiceInstanceChip}
            onRemoveGroup={clearServiceInstances}
            renderValue={(value) => Resource.parseServiceInstanceFilterValue(value).label}
          />
        </StackItem>
      )}
      {filter.includeOwned && (
        <StackItem>
          <ActiveFilterGroup
            title={words("resources.filters.service.includeOwned.label")}
            values={[words("resources.filters.service.includeOwned.chipValue")]}
            onRemove={removeIncludeOwned}
            onRemoveGroup={removeIncludeOwned}
          />
        </StackItem>
      )}
    </ActiveFilters>
  );
};
