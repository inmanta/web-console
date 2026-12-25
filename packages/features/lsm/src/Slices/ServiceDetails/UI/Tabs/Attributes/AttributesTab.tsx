import React, { useMemo, useState } from "react";
import { words } from "@inmanta/web-console-core";
import type { ServiceModel } from "@inmanta/web-console-core";
import { useUrlStateWithString } from "@inmanta/web-console-core/Common";
import { useNavigateTo } from "@inmanta/web-console-core/Routing";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ListDetailPanel } from "@inmanta/web-console-ui/Components/ListDetailPanel";
import { AttributeDetails } from "./AttributeDetails";
import { AttributeList } from "./AttributeList";
import { createAttributeListItems } from "./helpers";
import { ATTRIBUTES_PANEL_HEIGHT, SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY } from "./types";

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
 * @props {Props} props - The component props
 *  @prop {ServiceModel} service - The service whose attributes, embedded entities and inter-service relations show
 *
 * @returns {React.FC<Props>} The attributes tab
 */
export const AttributesTab: React.FC<Props> = ({ service }) => {
  const navigateTo = useNavigateTo();
  const items = useMemo(() => createAttributeListItems(service), [service]);
  const [selectedPath, setSelectedPath] = useUrlStateWithString<string>({
    default: "",
    key: SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY,
    route: "ServiceDetails",
  });
  const [openedEntityPath, setOpenedEntityPath] = useState(selectedPath);
  const selectedItem = items.find((item) => item.path === selectedPath) ?? items[0];

  if (selectedItem === undefined) {
    return <EmptyView message={words("catalog.attributes.empty")} />;
  }

  const isSelectedEntityOpen =
    selectedItem.kind === "EmbeddedEntity" && selectedItem.path === openedEntityPath;
  const levelPath = isSelectedEntityOpen ? selectedItem.path : selectedItem.parentPath;
  const listedEntity = items
    .filter((item) => item.kind === "EmbeddedEntity")
    .find((entity) => entity.path === levelPath);
  const listedItems = items.filter((item) => item.parentPath === levelPath);
  const selectedIndex = listedItems.indexOf(selectedItem);

  const openEmbeddedEntity = (path: string) => {
    setOpenedEntityPath(path);
    setSelectedPath(path);
  };

  const goUpToEmbeddedEntity = (path: string) => {
    setOpenedEntityPath("");
    setSelectedPath(path);
  };

  return (
    <ListDetailPanel
      height={ATTRIBUTES_PANEL_HEIGHT}
      list={
        <AttributeList
          serviceName={service.name}
          listedItems={listedItems}
          listedEntity={listedEntity}
          selectedPath={selectedItem.path}
          onSelect={setSelectedPath}
          onOpen={openEmbeddedEntity}
          onGoUp={goUpToEmbeddedEntity}
        />
      }
      details={
        <AttributeDetails
          item={selectedItem}
          previousPath={listedItems[selectedIndex - 1]?.path ?? null}
          nextPath={listedItems[selectedIndex + 1]?.path ?? null}
          isStrictModifierEnforcement={service.strict_modifier_enforcement ?? false}
          entityAnnotations={service.entity_annotations}
          onSelect={setSelectedPath}
          onOpenRelatedService={(serviceName) =>
            navigateTo("ServiceDetails", { service: serviceName }, `?env=${service.environment}`)
          }
        />
      }
    />
  );
};
