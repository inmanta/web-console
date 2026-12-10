import { ParsedNumber } from "@inmanta/web-console-core/Language";

export interface EnvironmentSettings {
  settings: ValuesMap;
  definition: DefinitionMap;
}

export type ValuesMap = Record<string, boolean | string | ParsedNumber | Dict>;

export type Dict = Record<string, boolean | string | ParsedNumber>;

export type Value = ValuesMap[keyof ValuesMap];

export type DefinitionMap = Record<string, Definition>;

export type Definition =
  | BooleanDefinition
  | EnumDefinition
  | IntDefinition
  | PositiveFloatDefinition
  | DictDefinition
  | StrDefinition
  | UnknownDefinition;

/**
 * The annotations of an environment setting definition, with the same `web_*` keys as the
 * annotations of service entity attributes.
 */
export interface SettingAnnotations {
  /** Short readable name of the setting. */
  web_title?: string;
}

interface BaseDefinition {
  name: string;
  doc: string;
  recompile: boolean;
  update_model: boolean;
  agent_restart: boolean;
  section: string;
  protected: boolean;
  protected_by: string | null;

  /**
   * Annotations the server doesn't send yet. Until it does, the Configuration tab adds them for the
   * settings it knows.
   */
  annotations?: SettingAnnotations;
}

export interface UnknownDefinition extends BaseDefinition {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: any;
}

export interface BooleanDefinition extends BaseDefinition {
  type: "bool";
  default: boolean;
}

export interface EnumDefinition extends BaseDefinition {
  type: "enum";
  default: string;
  allowed_values: string[];
}

export interface IntDefinition extends BaseDefinition {
  type: "int";
  default: ParsedNumber;
}

export interface PositiveFloatDefinition extends BaseDefinition {
  type: "positive_float";
  default: ParsedNumber;
}

export interface DictDefinition extends BaseDefinition {
  type: "dict";
  default: Dict;
}

export interface StrDefinition extends BaseDefinition {
  type: "str";
  default: string;
}

/**
 * The values of an environment setting in the draft of the Configuration tab, and the handlers
 * that change the draft. Saving the draft happens for all settings at once.
 */
interface WithHandlers<ValueType extends Value> {
  /** The saved value, or the default when the setting was never saved. */
  savedValue: ValueType;

  /** The value in the draft. */
  value: ValueType;

  /** Whether the value in the draft differs from the saved value. */
  hasUnsavedChange: boolean;

  /** Sets the value in the draft. */
  set: (value: ValueType) => void;

  /** Sets the value in the draft to the default. */
  reset: () => void;

  /** Sets the value in the draft back to the saved value. */
  undo: () => void;
}

export type BooleanInputInfo = WithHandlers<boolean> & BooleanDefinition;
export type IntInputInfo = WithHandlers<ParsedNumber> & IntDefinition;
export type EnumInputInfo = WithHandlers<string> & EnumDefinition;
export type StrInputInfo = WithHandlers<string> & StrDefinition;

/**
 * Why the JSON editor text of a dict setting can't become its draft value: the text isn't valid
 * JSON, or it holds values other than text, numbers and true/false.
 */
export type DictEditError = "invalidJson" | "disallowedValues";

export type DictInputInfo = WithHandlers<Dict> &
  DictDefinition & {
    /** Why the editor text can't become the draft value, or null when it can. */
    editError: DictEditError | null;

    /** Sets why the editor text can't become the draft value, or null when it can. */
    setEditError: (editError: DictEditError | null) => void;
  };
export type PositiveFloatInputInfo = WithHandlers<ParsedNumber> & PositiveFloatDefinition;

export type InputInfo =
  | BooleanInputInfo
  | IntInputInfo
  | EnumInputInfo
  | DictInputInfo
  | StrInputInfo
  | PositiveFloatInputInfo;

export type SectionnedInputInfo = Record<string, InputInfo[]>;
