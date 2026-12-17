import { FormFieldData } from "@inmanta/web-console-core";
import { useGetServiceModel } from "@inmanta/web-console-core/Queries/Slices/Service";
import {
  useGetInstances,
  useSuggestedValues,
} from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";

/**
 * The FormFieldData the app provides: it loads the data of the form fields from the server.
 * It isn't exported from the Dependency index: it imports queries, which import DependencyContext.
 */
export const FormFieldDataImpl: FormFieldData = {
  useServiceModel: (serviceName) => useGetServiceModel(serviceName).useContinuous(),
  useInstances: (serviceName, params) => useGetInstances(serviceName).useContinuous(params),
  useSuggestedValues: (suggestions, suggestionVariables, fieldScopes) =>
    useSuggestedValues(suggestions, suggestionVariables, fieldScopes).useOneTime(),
};
