export { SUGGESTION_NAMESPACES, substituteVariables } from "./SuggestionVariables";
export type {
  SuggestionVariables,
  FieldReference,
  ParsedReference,
  SubstitutionValues,
} from "./SuggestionVariables";
export {
  collectSuggestionReferences,
  getFieldDependencyNames,
  getFieldReferences,
  getUnsupportedFieldPaths,
  resolveFieldReference,
} from "./fieldReferences";
export type { FieldScopes } from "./fieldReferences";
export { isStringOrNumber, normalizeSuggestions } from "./helpers";
