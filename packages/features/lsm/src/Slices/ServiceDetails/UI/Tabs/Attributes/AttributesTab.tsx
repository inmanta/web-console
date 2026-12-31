import React, { useMemo, useState } from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { ServiceModel } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { useNavigateTo } from "@inmanta/web-console-core/Routing";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ListDetailPanel } from "@inmanta/web-console-ui/Components/ListDetailPanel";
import type { StructuredJsonView } from "@inmanta/web-console-ui/Components/StructuredJsonToggle";
import { AttributeDetails } from "./AttributeDetails";
import { AttributeList } from "./AttributeList";
import { AttributesToolbar } from "./AttributesToolbar";
import { ServiceJsonSchema } from "./ServiceJsonSchema";
import {
  createAttributeListGroups,
  createAttributeListItems,
  filterAttributeListItems,
} from "./helpers";
import { SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY } from "./types";
import type { AttributeListGroup } from "./types";

interface Props {
  service: ServiceModel;
}

/**
 * The Attributes tab of the Service Details: the fields of the service entity in a list that shows
 * one level at a time, and the selected one in a resizable panel next to it. The path of the
 * selected item is kept in the URL, so a link opens it; without one, or when the service doesn't
 * have it, the first item is selected. The list shows the level of the selected item, or the items
 * inside it when it is an embedded entity that was opened.
 *
 * With a filter, the list shows the matches from every level instead, and the first match shows in
 * the panel when the selected item is not one of them. The JSON view replaces the list and the
 * panel with the JSON schema of the service.
 *
 * @props {Props} props - The component props
 *  @prop {ServiceModel} service - The service whose attributes, embedded entities and inter-service relations show
 *
 * @returns {React.FC<Props>} The attributes tab
 */
export const AttributesTab: React.FC<Props> = ({ service }) => {
  const navigateTo = useNavigateTo();
  const [view, setView] = useState<StructuredJsonView>("structured");
  const [filterText, setFilterText] = useState("");
  const [selectedPath, setSelectedPath] = useUrlStateWithString<string>({
    default: "",
    key: SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY,
    route: "ServiceDetails",
  });
  const [openedEntityPath, setOpenedEntityPath] = useState(selectedPath);
  const items = useMemo(() => createAttributeListItems(service), [service]);
  const topLevelGroups = useMemo(
    () =>
      createAttributeListGroups(
        items.filter((item) => item.parentPath === ""),
        service.entity_annotations
      ),
    [items, service.entity_annotations]
  );
  const selectedItem =
    items.find((item) => item.path === selectedPath) ?? topLevelGroups[0]?.items[0];

  if (selectedItem === undefined) {
    return <EmptyView message={words("catalog.attributes.empty")} />;
  }

  const isSelectedEntityOpen =
    selectedItem.kind === "EmbeddedEntity" && selectedItem.path === openedEntityPath;
  const levelPath = isSelectedEntityOpen ? selectedItem.path : selectedItem.parentPath;
  const isFiltered = filterText.trim() !== "";

  const getListedGroups = (): AttributeListGroup[] => {
    if (isFiltered) {
      return [{ formTab: null, items: filterAttributeListItems(items, filterText) }];
    }

    if (levelPath === "") {
      return topLevelGroups;
    }

    return [{ formTab: null, items: items.filter((item) => item.parentPath === levelPath) }];
  };

  const listedGroups = getListedGroups();
  const listedItems = listedGroups.flatMap((group) => group.items);
  const shownItem =
    isFiltered && !listedItems.includes(selectedItem) ? listedItems[0] : selectedItem;
  const shownIndex = listedItems.indexOf(shownItem);

  const openEmbeddedEntity = (path: string) => {
    setFilterText("");
    setOpenedEntityPath(path);
    setSelectedPath(path);
  };

  const goUpToEmbeddedEntity = (path: string) => {
    setOpenedEntityPath("");
    setSelectedPath(path);
  };

  const selectItem = (path: string) => {
    // A match can sit outside the opened embedded entity.
    if (isFiltered) {
      setOpenedEntityPath("");
    }

    setSelectedPath(path);
  };

  const selectFromDetails = (path: string) => {
    if (!listedItems.some((item) => item.path === path)) {
      setFilterText("");
    }

    selectItem(path);
  };

  const renderStructuredView = () => {
    if (isFiltered && listedItems.length === 0) {
      return (
        <EmptyView
          message={words("empty.filtered.message")}
          onResetFilters={() => setFilterText("")}
        />
      );
    }

    return (
      <ListDetailPanel
        list={
          <AttributeList
            serviceName={service.name}
            listedGroups={listedGroups}
            listedItems={listedItems}
            levelPath={isFiltered ? "" : levelPath}
            isFiltered={isFiltered}
            selectedPath={shownItem.path}
            onSelect={selectItem}
            onOpen={openEmbeddedEntity}
            onGoUp={goUpToEmbeddedEntity}
          />
        }
        details={
          <AttributeDetails
            item={shownItem}
            previousPath={listedItems[shownIndex - 1]?.path ?? null}
            nextPath={listedItems[shownIndex + 1]?.path ?? null}
            isStrictModifierEnforcement={service.strict_modifier_enforcement ?? false}
            entityAnnotations={service.entity_annotations}
            onSelect={selectFromDetails}
            onOpenRelatedService={(serviceName) =>
              navigateTo("ServiceDetails", { service: serviceName }, `?env=${service.environment}`)
            }
          />
        }
      />
    );
  };

  return (
    <Stack style={{ height: "100%" }}>
      <StackItem>
        <AttributesToolbar
          filterText={filterText}
          onFilterTextChange={setFilterText}
          view={view}
          onViewChange={setView}
        />
      </StackItem>
      <StackItem isFilled style={{ minHeight: 0 }}>
        {view === "json" ? (
          <ServiceJsonSchema serviceName={service.name} />
        ) : (
          renderStructuredView()
        )}
      </StackItem>
    </Stack>
  );
};
