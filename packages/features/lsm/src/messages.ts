import { ParsedNumber } from "@inmanta/web-console-core";
// Loads the words of the shared components into WordsRegistry: this package uses them, and with
// project references a package only sees the declaration merging of the files it imports.
import type {} from "@inmanta/web-console-ui/messages";

/**
 * The English messages of the Lifecycle Service Manager.
 */
export const lsmMessages = {
  "load.previous": "Load previous",
  "load.next": "Load next",

  options: "Options",
  attributes: "Attributes",
  events: "Events",
  showMore: "Show more",
  showLess: "Show less",

  "id.copy": "Copy full service instance id to clipboard",
  "serviceIdentity.copy": "Copy identifier to clipboard",
  "inventory.title": (serviceTitle: string) => `Service Inventory: ${serviceTitle}`,
  "inventory.empty.message": (serviceTitle: string) =>
    `No instances found for service ${serviceTitle}`,
  "inventory.column.state": "State",
  "inventory.collumn.deploymentProgress": "Deployment Progress",
  "inventory.statustab.diagnose": "Diagnose",
  "inventory.statustab.setInstanceState": "Set state to",
  "inventory.statustab.confirmTitle": "Confirm set state transfer",
  "inventory.statustab.confirmMessage": (name: string, state: string) =>
    `Are you sure you want to set state of instance ${name} to ${state}?`,
  "inventory.resourcesTab.empty.title": "No resources found",
  "inventory.resourcesTab.empty.body": "No resources could be found for this instance.",
  "inventory.deploymentProgress.waiting": "In Progress",
  "inventory.deploymentProgress.failed": "Failed",
  "inventory.deploymentProgress.deployed": "Ready",
  "inventory.deploymentProgress.notFound": "No resources available yet",
  "inventory.addInstance.failed": "Creating instance failed",
  "inventory.addInstance.title": (serviceTitle: string) =>
    `Create a new instance of ${serviceTitle} with the following parameters`,
  "inventory.addInstance.button": "Add instance",
  "inventory.createInstance.title": "Create instance",
  "inventory.createInstance.route.label": "Create Instance",
  "inventory.editInstance.button": "Edit",
  "inventory.editInstance.title": "Edit instance",
  "inventory.editInstance.route.label": "Edit Instance",
  "inventory.duplicateInstance.button": "Duplicate",
  "inventory.duplicateInstance.title": "Duplicate instance",
  "inventory.duplicateInstance.route.label": "Duplicate Instance",
  "inventory.editInstance.failed": "Editing instance failed",
  "inventory.editInstance.header": (instanceId: string) =>
    `Edit the attributes of instance ${instanceId}`,
  "inventory.duplicateInstance.header": (instanceId: string) =>
    `Create an instance based of instance ${instanceId}`,
  "inventory.deleteInstance.failed": "Deleting instance failed",
  "inventory.deleteInstance.title": "Delete instance",
  "inventory.deleteInstance.header": (instanceName: string, serviceTitle: string) =>
    `Are you sure you want to delete instance ${instanceName} of service ${serviceTitle}?`,
  "inventory.destroyInstance.button": "Destroy",
  "inventory.destroyInstance.failed": "Destroying instance failed",
  "inventory.destroyInstance.title": "Destroy instance",
  "inventory.destroyInstance.header": (instanceName: string, serviceTitle: string) =>
    `Are you absolutely sure you want to permanently destroy instance ${instanceName} of service ${serviceTitle}?`,
  "inventory.destroyInstance.text": "This action cannot be undone.",
  "inventory.filters.state.label": "State",
  "inventory.filters.state.placeholder": "Select a state...",
  "inventory.filters.id.placeholder": "Filter by id...",
  "inventory.filters.idOrIdentity.placeholder": (identityName: string) =>
    `Filter by ${identityName} or id...`,
  "inventory.filters.attributeSet.label": "Attribute set (not empty / empty)",
  "inventory.filters.attributeSet.activeLabel": "Attribute set",
  "inventory.filters.attributeSet.active": "Active",
  "inventory.filters.attributeSet.candidate": "Candidate",
  "inventory.filters.attributeSet.rollback": "Rollback",
  "inventory.filters.attributeSet.placeholder": "Filter by attribute set...",
  "inventory.filters.deleted.label": "Deleted",
  "inventory.filters.deleted.include.label": "Include",
  "inventory.filters.deleted.include.description": "Also include deleted instances",
  "inventory.filters.deleted.only.label": "Only",
  "inventory.filters.deleted.only.description": "Only show deleted instances",
  "serviceDetails.title": (serviceTitle: string) => `Service Details: ${serviceTitle}`,
  "inventory.test.creating": "creating",

  "instanceDetails.button": "Show instance",
  "instanceDetails.page.title": (serviceTitle: string, instance: string) =>
    `${serviceTitle}: ${instance}`,
  "instanceDetails.route.label": (instance: string) => `Instance Details: ${instance}`,
  "instanceDetails.page.errorFallback": "Something went wrong retrieving the instance details",
  "instanceDetails.page.errorFallback.title": "Error",
  "instanceDetails.page.noData": "There is no data available to display.",
  "instanceDetails.page.noData.errorTitle": "No Data",
  "instanceDetails.history.diagnose": "Diagnose",
  "instanceDetails.history.error": "Error loading Version History",
  "instanceDetails.details.created": "Created:",
  "instanceDetails.details.updated": "Updated:",
  "instanceDetails.tabs.documentation": "Documentation",
  "instanceDetails.tabs.resources.deploymentProgress": "Deployment Progress",
  "instanceDetails.tabs.resources.EmptyResources": "There is no data about deployment progress.",
  "instanceDetails.tabs.documentation.noData":
    "There is no documentation available for this version.",
  "instanceDetails.tabs.events.noData": "There is no events data available for this version.",
  "instanceDetails.tabs.disabled.resources-tooltip":
    "This tab is only available for the latest version.",
  "instanceDetails.documentation.noAttributeForVersion": (attributeName) =>
    `There is no documentation for ${attributeName} in this version.`,
  "instanceDetails.documentation.openPreviewer": "Open in Previewer",
  active_attributes: "Active",
  candidate_attributes: "Candidate",
  rollback_attributes: "Rollback",
  "instanceDetails.resetSort": "Reset sorting",
  "instanceDetails.table.attributeKey": "Attribute",
  "instanceDetails.table.sorting.tooltip": "The sorting can be resetted in the table options.",
  "instanceDetails.setState.label": "Set state",
  "instanceDetails.setState.advanced": "Advanced",
  "instanceDetails.forceState.label": "Force state",
  "instanceDetails.stateTransfer.confirmTitle": "Confirm set state transfer",
  "instanceDetails.expertActions": "Expert Actions",
  "instanceDetails.expert.editModal.title": "Confirm Attributes update",
  "instanceDetails.expert.editModal.message": (selectedSet) => `
  You are performing an update on the ${selectedSet} in expert mode, are you certain you want to proceed?
  `,
  "instanceDetails.expert.confirm.warning": "DANGER: This is an irreversible action!",
  "instanceDetails.expert.forceUpdate": "Force Update",
  "instanceDetails.expert.editModal.success": "Attributes updated successfully",
  "instanceDetails.API.message.update": (username) =>
    username ? `Triggered from the console by ${username}` : "Triggered from the console",
  "instanceDetails.state.noOperation": "no operation",
  "instanceDetails.operation.selectLabel": "Select an operation",
  "instanceDetails.events.column.eventType": "Event type",
  "instanceDetails.events.column.report": "Compile Report",
  "instanceDetails.events.validationReport": "Validation",
  "instanceDetails.events.seeAll": "See all events",

  "config.reset": "Reset",
  "config.reset.description": "Reset to service defaults",
  "config.empty": "No settings found",

  "events.empty.title": "No events found",
  "events.empty.body": "No events could be found for this instance and the specified filters",
  "events.title": "Service Instance Events",
  "events.caption": (id: string) => `Showing events of instance ${id}`,
  "events.filters.source.placeholder": "Select a source state...",
  "events.filters.destination.placeholder": "Select a destination state...",
  "events.filters.eventType.placeholder": "Select an Event Type...",
  "events.filters.version.placeholder": "Filter by version...",

  "diagnose.action": "Apply",
  "diagnose.empty": (instanceId: string) => `No errors were found for instance ${instanceId}`,
  "diagnose.failure.title": "Deployment failure",
  "diagnose.links.resourceDetails": "Resource Details",
  "diagnose.links.modelVersionDetails": "Model Version Details",
  "diagnose.links.compileReport": "Compile Report",
  "diagnose.rejection.title": "Validation failure",
  "diagnose.rejection.traceback": "Show full traceback",
  "diagnose.rejection.errorsCount": (amount: number) => `${amount} errors`,
  "diagnose.rejection.errorCategory": "Category",
  "diagnose.rejection.errorLocation": "Location",
  "diagnose.rejection.showDetails": "Show details",
  "diagnose.rejection.showDetailsAriaLabel": (index: number) => `Show details for error ${index}`,
  "diagnose.rejection.instanceVersion": (version: ParsedNumber) => `Instance version: ${version}`,
  "diagnose.main.subtitle": (instanceId: string) =>
    `The following errors were found related to instance ${instanceId}`,
  "diagnose.title": "Diagnose Service Instance",
  "diagnose.slider.title":
    "The number of lifecycle versions to look back when diagnosing failures.",
  "diagnose.slider.description":
    "The slider determines how many lifecycle versions to look back when diagnosing failures.",

  "orders.title": "Orders Overview",
  "orders.route.label": "Orders",
  "ordersDetails.title": "Order Details",
  "orders.column.created_at": "Created at",
  "orders.column.completed_at": "Completed at",
  "orders.column.progress": "Deployment Progress",
  "orders.column.description": "Description / Order Id",
  "orders.column.action": "Action",
  "orders.column.serviceEntity": "Service Entity",
  "orders.column.instance": "Instance",
  "orders.row.dependencies": "Dependencies",
  "orders.row.config": "Config",
  "orders.row.failureType": "Failure Type",
  "orders.row.reason": "Reason",
  "orders.row.compilerReport": "Show Compile Report",
  "orders.row.body": "Body",
  "orders.table.empty": "No orders could be found.",
  "orderDetails.table.empty": "No orders details could be found.",
  "orders.row.empty": "Empty",
  "orders.row.instanceCreationFailed": "Order failed to create instance.",
  "orders.status.failed": "failed",
  "orders.status.acknowledged": "acknowledged",
  "orders.status.completed": "completed",
  "orders.status.in_progress": "in progress",
  "orders.disabled":
    "Your licence doesn't give you access to the Orders Feature, please contact support for more details.",

  "catalog.title": "Service Catalog",
  "catalog.empty.message": "No services found",
  "catalog.summary.empty": "No instance summary found",
  "catalog.button.inventory": "Inventory",
  "catalog.column.service": "Service",
  "catalog.column.instances": "Instances",
  "catalog.filter.placeholder": "Filter services",
  "catalog.serviceCount": (serviceCount: number) =>
    `${serviceCount} ${serviceCount === 1 ? "service" : "services"}`,
  "catalog.serviceCount.filtered": (matchingServiceCount: number, serviceCount: number) =>
    `${matchingServiceCount} of ${serviceCount} ${serviceCount === 1 ? "service" : "services"}`,
  "catalog.section.ungrouped": "Other services",
  "catalog.section.count": (serviceCount: number, instanceCount: number) =>
    `${serviceCount} ${serviceCount === 1 ? "service" : "services"} · ${instanceCount} ${instanceCount === 1 ? "instance" : "instances"}`,
  "catalog.ownedServices.count": (ownedServiceCount: number) =>
    `${ownedServiceCount} owned ${ownedServiceCount === 1 ? "service" : "services"}`,
  "catalog.ownedServices.notSuccess": "Owned services not up",
  "catalog.ownedServices.ownedServiceState": (
    ownedServiceTitle: string,
    stateDisplayName: string
  ) => `${ownedServiceTitle}: ${stateDisplayName}`,
  "catalog.delete.modal.title": "Delete Service",
  "catalog.delete.title": (serviceTitle: string) =>
    `Are you sure you want to delete service ${serviceTitle}?`,
  "catalog.delete.failed": "Deleting service failed",
  "catalog.callbacks.delete.title": "Delete Callback",
  "catalog.callbacks.delete": (url: string) =>
    `Are you sure you want to delete callback with url "${url}"?`,
  "catalog.callbacks.delete.failed": "Deleting callback failed",
  "catalog.callbacks.url": "Url",
  "catalog.callbacks.minimalLogLevel": "Minimal Log Level",
  "catalog.callbacks.eventTypes": "Event Types",
  "catalog.callbacks.uuid.copy": "Copy full callback id to clipboard",
  "catalog.lifecycle.column.source": "Source",
  "catalog.lifecycle.column.target": "Target",
  "catalog.lifecycle.column.error": "Error",
  "catalog.lifecycle.column.targetOperation": "Target Operation",
  "catalog.lifecycle.column.errorOperation": "Error Operation",
  "catalog.lifecycle.column.description": "Description",
  "catalog.lifecycle.column.eventTrigger": "Event trigger",
  "catalog.lifecycle.validate": "Validate",
  "catalog.lifecycle.validate.tooltip":
    "This transfer goes to the error target when validation fails.",
  "catalog.lifecycle.config.tooltip": (configName: string) =>
    `This transfer is enabled when ${configName} is set to true.`,
  "catalog.lifecycle.trigger.api_set_state": "Api Set State",
  "catalog.lifecycle.trigger.resource_based": "Resource Based",
  "catalog.lifecycle.trigger.auto": "Auto",
  "catalog.lifecycle.trigger.on_update": "On Update",
  "catalog.lifecycle.trigger.on_delete": "On Delete",
  "catalog.attributes.empty": "No attributes found for the service",
  "catalog.attributes.path": "Path to the listed attributes",
  "catalog.attributes.backTo": (levelName: string) => `Back to ${levelName}`,
  "catalog.attributes.filter.placeholder": "Filter by attribute name",
  "catalog.attributes.filter.parentPath": (embeddedEntityNames: string[]) =>
    `in ${embeddedEntityNames.join(" › ")}`,
  "catalog.attributes.view.label": "View of the attributes",
  "catalog.attributes.keyAttribute": "Key attribute",
  "catalog.attributes.description.empty": "No description in the model.",
  "catalog.attributes.listSeparator": ", ",
  "catalog.attributes.nameValueSeparator": ": ",
  "catalog.attributes.modifier": "Modifier",
  "catalog.attributes.modifier.help.r":
    "Can only be set by an allocator. The create and edit forms don't show it.",
  "catalog.attributes.modifier.help.rw":
    "Can be set when the instance is created. It can't be changed after that.",
  "catalog.attributes.modifier.help.rw+": "Can be set freely during any phase of the lifecycle.",
  "catalog.attributes.modifier.help.embeddedEntity": (isStrictModifierEnforcement: boolean) =>
    `In an embedded entity, rw attributes can be set when an entry is added, also in the edit form. They can't be changed on an existing entry. The orchestrator ${
      isStrictModifierEnforcement ? "enforces" : "doesn't enforce"
    } modifiers here, because the service has strict_modifier_enforcement ${
      isStrictModifierEnforcement ? "on" : "off"
    }.`,
  "catalog.attributes.relatedService": "Related service",
  "catalog.attributes.defaultValue": "Default value",
  "catalog.attributes.arity": "Arity",
  "catalog.attributes.arity.exactly": (limit: ParsedNumber) => `exactly ${limit}`,
  "catalog.attributes.arity.orMore": (lowerLimit: ParsedNumber) => `${lowerLimit} or more`,
  "catalog.attributes.arity.optional": "0 or 1",
  "catalog.attributes.arity.between": (lowerLimit: ParsedNumber, upperLimit: ParsedNumber) =>
    `${lowerLimit} to ${upperLimit}`,
  "catalog.attributes.arity.help": (
    arity: string,
    arityInWords: string,
    isInEmbeddedEntity: boolean
  ) =>
    `How many ${isInEmbeddedEntity ? "each parent entry" : "an instance"} can have. ${arity} means ${arityInWords}.`,
  "catalog.attributes.arity.help.notation":
    "The model's notation is [min:max]. An empty max means no limit, and a single number means exactly that many.",
  "catalog.attributes.keyAttributes": "Key attributes",
  "catalog.attributes.keyAttributes.help":
    "Their values tell one entry from another, so the orchestrator can match entries when an instance is updated.",
  "catalog.attributes.validation": "Validation",
  "catalog.attributes.validation.help":
    "The type and limits the value is checked against, as set in the model. [] checks each item of a list, ? also allows an empty value.",
  "catalog.attributes.validation.oneOf": "One of",
  "catalog.attributes.validation.anyOf": "Any of",
  "catalog.attributes.showMoreOf": (name: string) => `Show more of ${name}`,
  "catalog.attributes.showLessOf": (name: string) => `Show less of ${name}`,
  "catalog.attributes.annotations": "Annotations",
  "catalog.attributes.annotations.helpButton": "Annotations help",
  "catalog.attributes.annotations.help":
    "Key-value pairs set in the model. Keys starting with web_ are for the web console, keys starting with inmanta_ for the orchestrator. Other keys are free to use.",
  "catalog.attributes.annotations.help.terms":
    "A key the web console uses opens an explanation of what it does.",
  "catalog.attributes.annotations.help.notInForms":
    "The create and edit forms don't show r fields, so this has no effect.",
  "catalog.attributes.web_tab.noIcon": "No icon",
  "catalog.attributes.web_tab.help.tab": ({
    isEmbeddedEntity,
    isInEditForm,
  }: {
    isEmbeddedEntity: boolean;
    isInEditForm: boolean;
  }) =>
    `${isInEditForm ? "The create and edit forms show" : "The create form shows"} ${
      isEmbeddedEntity ? "the whole sub-form" : "the field"
    } on this tab.`,
  "catalog.attributes.web_tab.help.embeddedEntity":
    "Only top-level fields go on a tab, so this has no effect.",
  "catalog.attributes.web_tab.help.noWebTabs":
    "The service has no web_tabs, so the forms ignore this.",
  "catalog.attributes.web_tab.help.invalidWebTabs":
    "The service's web_tabs is not valid, so the create form shows an error.",
  "catalog.attributes.web_tab.help.unknownKey":
    "Not a key of the service's web_tabs, so the create form shows an error.",
  "catalog.attributes.unit.offeredUnits": "Available units",
  "catalog.attributes.unit.help.web_presentation":
    "The form shows a unit picker. Instance pages show the value in a readable unit.",
  "catalog.attributes.unit.help.web_presentation.notInForms":
    "Instance pages show the value in a readable unit.",
  "catalog.attributes.unit.help.web_unit": "The value is stored in this unit. The form offers:",
  "catalog.attributes.unit.help.web_unit.notInForms":
    "The value is stored in this unit. Instance pages show it in one of:",
  "catalog.attributes.unit.help.web_unit_scales":
    "Which units are available: metric (steps of 1000), iec (steps of 1024) or both.",
  "catalog.attributes.unit.help.web_unit_scales.duration": "No effect on durations.",
  "catalog.attributes.unit.help.web_unit_scales.notBaseUnit": (webUnit: string) =>
    `No effect, because ${webUnit} is not a base unit.`,
  "catalog.attributes.unit.help.web_unit_scales.unknown":
    "Not metric, iec or both, so the units of both are available.",
  "catalog.attributes.unit.help.web_unit_display": (displayUnit: string) =>
    `An empty create form starts in ${displayUnit}.`,
  "catalog.attributes.unit.help.web_unit_display.notOffered": (webUnit: string) =>
    `Not a unit the form offers, so an empty create form starts in ${webUnit}.`,
  "catalog.attributes.unit.help.notNumeric":
    "Units only work on int and float attributes, so this has no effect.",
  "catalog.attributes.unit.help.missingWebUnit":
    "web_unit is missing or empty, so the value is treated as a plain number.",
  "catalog.attributes.unit.help.unknownWebUnit":
    "The web console doesn't know this web_unit, so the value is treated as a plain number.",
  "catalog.attributes.suggestedValues": "Suggested values",
  // A template PatternFly's LabelGroup fills in, not a JS template string.
  "catalog.attributes.suggestedValues.more": "${remaining} more",
  "catalog.attributes.suggestedValues.storedValues.help":
    "Each of these labels stands for a stored value:",
  "catalog.attributes.suggestedValues.help.literal": "The form suggests these values.",
  "catalog.attributes.suggestedValues.help.parameters":
    "The form suggests the values of this orchestrator parameter.",
  "catalog.attributes.suggestedValues.help.graphql": (root: string) =>
    `The form suggests the results of the ${root} query.`,
  "catalog.attributes.suggestedValues.help.invalid":
    "Not a valid literal, parameters or graphql suggestion, so the form suggests nothing.",
  "catalog.attributes.suggestedValues.help.unsupportedField":
    "The forms show no suggestions for this kind of field, so this has no effect.",
  "catalog.attributes.suggestedValues.placeholders.help":
    "The form suggests nothing while one of these has no value:",
  "catalog.attributes.suggestedValues.placeholder.entity_type": "The name of the service.",
  "catalog.attributes.suggestedValues.placeholder.identifying_attribute":
    "The value of the instance's identifying attribute.",
  "catalog.attributes.suggestedValues.placeholder.instance_id":
    "The id of the instance. A new instance doesn't have one yet.",
  "catalog.attributes.suggestedValues.placeholder.environment": "The id of the environment.",
  "catalog.attributes.suggestedValues.placeholder.field": "A top-level field fills this in:",
  "catalog.attributes.suggestedValues.placeholder.sameEntryField":
    "A field in the same entry fills this in:",
  "catalog.attributes.suggestedValues.placeholder.fieldInEmbeddedEntity":
    "A field in this embedded entity fills this in:",
  "catalog.attributes.suggestedValues.placeholder.unknownField":
    "The create form has no field at this path.",
  "catalog.attributes.suggestedValues.placeholder.unsupportedPath":
    "The web console can't read this path.",
  "catalog.attributes.suggestedValues.placeholder.unknown":
    "The web console doesn't know this placeholder.",
  "catalog.attributes.documentation.help.web_presentation":
    "Each instance shows the value as a section of its Documentation tab.",
  "catalog.attributes.documentation.help.web_title":
    "The title of the section. It shows when the tab has more than one section.",
  "catalog.attributes.documentation.help.web_icon":
    "The icon in front of the section title. It shows when the tab has more than one section.",
  "catalog.attributes.documentation.help.web_order":
    "The position among the sections, lowest first. Sections without one, or with -1, come last.",
  "catalog.attributes.documentation.help.web_default_open":
    "Whether the section starts open. If this is true for none of the sections, the first one starts open.",
  "catalog.attributes.documentation.help.web_content_type":
    "The content type of the value. For now, only Markdown is supported.",
  "catalog.attributes.documentation.help.missingWebTitle":
    "Needs a web_title to show on the Documentation tab.",
  "catalog.attributes.documentation.help.embeddedEntity":
    "Only top-level attributes show on the Documentation tab, so this has no effect.",

  "resources.resourceActions.dryRun.tooltip.instance":
    "Preview what deploying the resources in the chosen scope of this service instance would change, against the version you select. Nothing is deployed.",
  "resources.resourceActions.deploy.tooltip.instance":
    "Enforce the compliance of the resources in the chosen scope of this service instance. Resources that are already compliant are skipped.",
  "resources.resourceActions.repair.tooltip.instance":
    "(Re-)enforce the intent of every resource in the chosen scope of this service instance. Fixes any drift from the desired state, even for resources marked as compliant.",
  "resources.resourceActions.instance.deleted.disabled":
    "This instance is deleted, so its resources can no longer be deployed or repaired.",
  "resources.resourceActions.instance.empty.disabled":
    "This instance has no resources to deploy or repair.",
  "resources.resourceActions.catalog.loading":
    "Loading the service catalog to work out the deploy scope.",
  "resources.resourceActions.catalog.error":
    "The service catalog couldn't be loaded, so the deploy scope is unavailable.",

  "markdownPreviewer.hint.title": "Preview Only",
  "markdownPreviewer.hint.body":
    "This editor is for preview purposes only. Changes made here will not be saved into the service attributes.",
  "markdownPreviewer.pageTitle": (serviceTitle: string, instance: string) =>
    `Markdown Preview: ${serviceTitle} - ${instance}`,
  "markdownPreviewer.route.label": (instance: string) => `Markdown Preview: ${instance}`,
};

type LsmMessages = typeof lsmMessages;

declare module "@inmanta/web-console-core/I18n/words" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface WordsRegistry extends LsmMessages {}
}
