import { useContext, useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FormSuggestion, SuggestedValues, words } from "@inmanta/web-console-core";
import { useDebounce } from "@inmanta/web-console-core/Common/useDebounce";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { TypedDocumentString } from "@inmanta/web-console-core/Domain/GraphQL/generated/graphql";
import {
  FieldScopes,
  ParsedReference,
  SUGGESTION_NAMESPACES,
  SubstitutionValues,
  SuggestionVariables,
  collectSuggestionReferences,
  getUnsupportedFieldPaths,
  normalizeSuggestions,
  resolveFieldReference,
  substituteVariables,
} from "@inmanta/web-console-core/FormState/Suggestions";
import { useGet, useGraphQLRequest } from "@inmanta/web-console-core/Queries/Helpers";
import { KeyFactory, SliceKeys } from "@inmanta/web-console-core/Queries/Helpers/KeyFactory";
import { getParametersKey } from "@inmanta/web-console-core/Queries/Slices/Parameters";
import {
  buildSuggestionQuery,
  extractNodes,
  getInvalidFilterKeys,
  getUnsupportedPaths,
  projectNodes,
} from "./graphqlSuggestions";

interface ResponseData {
  parameter?: { metadata?: { values?: unknown } };
}

/**
 * The default field scopes for a caller with no cascading references: both roots undefined,
 * so any `${form.*}`/`${self.*}` reference stays unresolved rather than throwing.
 */
const NO_FIELD_SCOPES: FieldScopes = { form: undefined, self: undefined };

/**
 * The outcome of resolving a suggestion's `${...}` references. `substitution` maps every
 * reference to its value; `isResolvable` means safe to fetch; `hasUnresolvedDependency` means a
 * cascading source field has no value yet; `referenceError` is a model error from the references
 * alone.
 */
interface ResolvedReferences {
  substitution: SubstitutionValues;
  isResolvable: boolean;
  hasUnresolvedDependency: boolean;
  referenceError: string | null;
}

/**
 * Resolves a suggestion's `${...}` references in one pass shared by both flavors: context
 * namespaces from `contextValues`, `${form.*}`/`${self.*}` from `fieldScopes` via jsonpath.
 * An absent context value yields no suggestions; an unresolved field dependency sets
 * `hasUnresolvedDependency` (the field stays editable, we only hint).
 *
 * @example
 * resolveReferences(refs, { entity_type: "network" }, { form: { site: "a" }, self: {} }) // => { isResolvable: true, hasUnresolvedDependency: false, ... }
 */
const resolveReferences = (
  references: ParsedReference[],
  contextValues: SubstitutionValues,
  fieldScopes: FieldScopes
): ResolvedReferences => {
  const substitution: SubstitutionValues = { ...contextValues };
  const unknown: string[] = [];
  let hasFieldReference = false;
  let hasUnresolvedField = false;
  let hasUnresolvedContext = false;

  for (const reference of references) {
    if (reference.kind === "Unknown") {
      unknown.push(reference.raw);
    } else if (reference.kind === "Context") {
      if (!contextValues[reference.namespace]) {
        hasUnresolvedContext = true;
      }
    } else {
      hasFieldReference = true;
      const resolved = resolveFieldReference(reference, fieldScopes);

      if (resolved !== undefined) {
        substitution[reference.raw] = resolved;
      } else {
        hasUnresolvedField = true;
      }
    }
  }

  const unsupportedFieldPaths = getUnsupportedFieldPaths(references);
  const referenceError =
    unknown.length > 0
      ? words("inventory.form.suggestions.unknownVariable")(
          unknown.join(", "),
          SUGGESTION_NAMESPACES.join(", ")
        )
      : unsupportedFieldPaths.length > 0
        ? words("inventory.form.suggestions.unsupportedFieldPath")(unsupportedFieldPaths.join(", "))
        : null;

  return {
    substitution,
    isResolvable: !referenceError && !hasUnresolvedContext && !hasUnresolvedField,
    hasUnresolvedDependency: !referenceError && hasFieldReference && hasUnresolvedField,
    referenceError,
  };
};

/**
 * React Query hook for a field's suggested values, normalized to `{ label, value }[]`:
 * literal inline, parameters fetched, graphql built and projected. `${...}` references
 * resolve first (context vars from `suggestionVariables` + cascading `${form.*}`/`${self.*}`
 * from `fieldScopes`); an unresolvable reference disables the fetch, an unresolved field
 * dependency also sets `hasUnresolvedDependency`, and an unknown/unsupported reference is a
 * `modelError`.
 *
 * @example
 * useSuggestedValues(field.suggestion, { entity_type: "network" }, fieldScopes).useOneTime() // => { data, hasUnresolvedDependency, isRefreshing, modelError, ... }
 */
export const useSuggestedValues = (
  suggestions: FormSuggestion | null | undefined,
  suggestionVariables: SuggestionVariables = {},
  fieldScopes: FieldScopes = NO_FIELD_SCOPES
): { useOneTime: () => SuggestedValues } => {
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const get = useGet(env)<ResponseData>;
  // Overrides any caller `environment` with the active environment id, so an author can
  // scope roots like `resources` without knowing the id.
  const resolvedVariables: SuggestionVariables = { ...suggestionVariables, environment: env };

  // Parses the references once per suggestion: they change only with the annotation, not on
  // every keystroke.
  const references = useMemo(() => collectSuggestionReferences(suggestions), [suggestions]);

  if (!suggestions) {
    return {
      useOneTime: () => ({
        data: null,
        error: null,
        isLoading: false,
        isFetching: false,
        modelError: null,
        hasUnresolvedDependency: false,
        isRefreshing: false,
      }),
    };
  }

  if (suggestions.type === "literal") {
    return {
      useOneTime: () => {
        const data = useMemo(() => normalizeSuggestions(suggestions.values), []);

        return {
          data,
          error: null,
          isLoading: false,
          isFetching: false,
          modelError: null,
          hasUnresolvedDependency: false,
          isRefreshing: false,
        };
      },
    };
  }

  const { substitution, isResolvable, hasUnresolvedDependency, referenceError } = resolveReferences(
    references,
    resolvedVariables,
    fieldScopes
  );

  if (suggestions.type === "graphql") {
    const graphqlQuery = suggestions.query;

    if (!graphqlQuery || !graphqlQuery.root || !graphqlQuery.value) {
      return {
        useOneTime: () => ({
          data: null,
          error: null,
          isLoading: false,
          isFetching: false,
          modelError: words("inventory.form.suggestions.invalidQuery"),
          hasUnresolvedDependency: false,
          isRefreshing: false,
        }),
      };
    }

    const unsupportedPaths = getUnsupportedPaths(graphqlQuery);
    const invalidFilterKeys = getInvalidFilterKeys(graphqlQuery);
    const modelError =
      referenceError ??
      (unsupportedPaths.length > 0
        ? words("inventory.form.suggestions.unsupportedPath")(unsupportedPaths.join(", "))
        : invalidFilterKeys.length > 0
          ? words("inventory.form.suggestions.invalidFilterKey")(invalidFilterKeys.join(", "))
          : null);

    return {
      useOneTime: () => {
        const queryString = buildSuggestionQuery(graphqlQuery, substitution);
        const debouncedQuery = useDebounce(queryString, 500);
        const execute = useGraphQLRequest();

        const query = useQuery({
          queryKey: getGraphQLSuggestionsKey.single(graphqlQuery.root, [debouncedQuery, env]),
          // Runs the runtime-built query untyped: codegen only types static documents.
          queryFn: () =>
            execute(
              new TypedDocumentString<Record<string, unknown>, Record<string, never>>(
                debouncedQuery
              )
            ),
          select: (data) =>
            normalizeSuggestions(projectNodes(extractNodes(data, graphqlQuery.root), graphqlQuery)),
          enabled: isResolvable && !modelError,
          // Keeps the previous source's options while the new ones load, so the shown label
          // doesn't flash to its raw value.
          placeholderData: keepPreviousData,
          // Keeps results fresh for the form's lifetime: a refetch on a second subscriber would
          // toggle the shared `isFetching` and flash every field on this query.
          staleTime: Infinity,
        });

        // True while the debounce lags the input: the data is still the previous query's.
        const isRefreshing = queryString !== debouncedQuery;

        return { ...query, modelError, hasUnresolvedDependency, isRefreshing };
      },
    };
  }

  const parameterName = suggestions.parameter_name || "";
  const modelError = referenceError;

  return {
    useOneTime: () => {
      const resolvedName = isResolvable ? substituteVariables(parameterName, substitution) : "";
      const debouncedName = useDebounce(resolvedName, 500);

      const query = useQuery({
        queryKey: getParametersKey.single(debouncedName || "no_parameter", [env]),
        queryFn: () => get(`/api/v1/parameter/${debouncedName}`),
        select: (data) => normalizeSuggestions(data.parameter?.metadata?.values),
        enabled: debouncedName !== "",
        // Keeps the previous source's options while the new ones load, so the shown label
        // doesn't flash to its raw value.
        placeholderData: keepPreviousData,
        // Keeps results fresh for the form's lifetime: a refetch on a second subscriber would
        // toggle the shared `isFetching` and flash every field on this query.
        staleTime: Infinity,
      });

      // True while the debounce lags the input: the data is still the previous query's.
      const isRefreshing = resolvedName !== debouncedName;

      return { ...query, modelError, hasUnresolvedDependency, isRefreshing };
    },
  };
};

export const getGraphQLSuggestionsKey = new KeyFactory(
  SliceKeys.serviceInstance,
  "graphql_suggestions"
);
