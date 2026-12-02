import type {
  FieldScopes,
  SuggestionVariables,
} from "@inmanta/web-console-core/FormState/Suggestions";
import type { FormSuggestion, ServiceInstanceModel, SuggestionValue } from "../Domain";
import type { ServiceInstanceParams } from "../Domain/ServiceInstanceParams";
import type { ServiceModel } from "../Domain/ServiceModel";
import type { UseQueryResult } from "@tanstack/react-query";

/**
 * The options a field offers from its suggestion annotation, and the state of getting them.
 */
export interface SuggestedValues {
  data: SuggestionValue[] | null | undefined;
  error: Error | null;
  isLoading: boolean;
  isFetching: boolean;

  /** A suggestion annotation the form can't use, e.g. an unknown reference. */
  modelError: string | null;

  /** A `${form.*}` or `${self.*}` reference points at a field that has no value yet. */
  hasUnresolvedDependency: boolean;

  /**
   * A referenced value changed and the new fetch still waits for the debounce, so `data` is for
   * the old value. `isFetching` only covers a request that is on its way.
   */
  isRefreshing: boolean;
}

/**
 * The data the `ui` form fields (FieldInputs) load: the related service of an inter-service
 * relation, the instances it can point to, and the suggested values of a field. The shell
 * provides the implementation, which calls the server.
 */
export interface FormFieldData {
  /** The service model of a related service, refreshed while shown. */
  useServiceModel(serviceName: string): UseQueryResult<ServiceModel, Error>;

  /** One page of a service's instances, refreshed while shown. */
  useInstances(
    serviceName: string,
    params: ServiceInstanceParams
  ): UseQueryResult<{ data: ServiceInstanceModel[] }, Error>;

  /** The values a field's suggestion annotation offers, with `${...}` references resolved. */
  useSuggestedValues(
    suggestions: FormSuggestion | null | undefined,
    suggestionVariables: SuggestionVariables | undefined,
    fieldScopes: FieldScopes
  ): SuggestedValues;
}
