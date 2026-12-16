import { TextInputTypes } from "@patternfly/react-core";
import {
  AttributeModel,
  FormAttributeResult,
  InstanceAttributeModel,
  ServiceInstanceModel,
} from "@inmanta/web-console-core";
import { cloneDeep, isEqual, merge } from "@inmanta/web-console-core/Language/collection";
import { AttributeInputConverter, AttributeResultConverter, InputType } from "./attributeConverter";
import { parseNumberWithType } from "./parseNumberWithType";

function isNumberArray(type: string): boolean {
  return ["float", "int"].filter((numberLike) => type.includes(`${numberLike}[]`)).length > 0;
}

function isNumberType(type: string): boolean {
  return (
    ["float", "int"].filter((numberLike) => type.includes(numberLike)).length > 0 &&
    !isNumberArray(type)
  );
}

export class AttributeInputConverterImpl implements AttributeInputConverter {
  /**
   * Determines what kind of input should be used for a Service Attribute
   */
  getInputType(attributeModel: AttributeModel): InputType {
    if (attributeModel.type.includes("dict")) {
      return "dict";
    }
    if (attributeModel.type.includes("bool")) {
      return "bool";
    }

    return this.matchTextInputWithPatternflyInput(attributeModel.type);
  }

  /**
   * Determines the default value for an attribute, taking into account the form input that will be rendered
   */
  getFormDefaultValue(
    inputType: InputType,
    defaultValueSet: boolean,
    defaultValue:
      string | null | boolean | string[] | { [x: string]: string | null | boolean | string[] }
  ):
    | string
    | null
    | boolean
    | string[]
    | { [x: string]: string | null | boolean | string[] }
    | undefined {
    if (defaultValueSet && defaultValue !== null) {
      return defaultValue;
    } else if (inputType === "bool") {
      return null;
    } else {
      return "";
    }
  }

  private matchTextInputWithPatternflyInput(type: string): TextInputTypes {
    if (isNumberType(type)) {
      return TextInputTypes.number;
    }

    return TextInputTypes.text;
  }

  /**
   * Updates to an instance should be applied (compared) to the candidate attribute set, if it's not empty,
   * and to the active attribute set otherwise
   */
  getCurrentAttributes(
    instance: Pick<ServiceInstanceModel, "candidate_attributes" | "active_attributes">
  ): InstanceAttributeModel | null {
    const candidateAttributes = instance.candidate_attributes;

    return candidateAttributes && Object.keys(candidateAttributes).length > 0
      ? instance.candidate_attributes
      : instance.active_attributes;
  }
}

export class AttributeResultConverterImpl implements AttributeResultConverter {
  /**
   * Parses a value to the expected inmanta type. Validation errors are handled by the backend for now
   * @param value The value of an attribute
   * @param type The expected inmanta type
   */
  ensureAttributeType(
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    value: any,
    type: string
  ): unknown {
    let parsedValue = value;

    try {
      if (type.includes("bool")) {
        parsedValue = toOptionalBoolean(value);
      } else if (
        type.includes("?") &&
        (value === "" || (Array.isArray(value) && value.length === 0))
      ) {
        parsedValue = null;
      } else if ((isNumberType(type) || isNumberArray(type)) && value === "") {
        parsedValue = null;
      } else if (isNumberArray(type)) {
        const parts = value.split(",").map((piece) => {
          const trimmed = piece.trim();
          const converted = Number(trimmed);

          if (Number.isFinite(converted)) {
            return converted;
          }

          return trimmed;
        });

        parsedValue = parts;
      } else if (isNumberType(type)) {
        parsedValue = parseNumberWithType(type, value);
      } else if (type.includes("[]")) {
        const parts = value.split(",").map((piece) => piece.trim());

        parsedValue = parts;
      } else if (type.includes("dict")) {
        parsedValue = JSON.parse(value);
      }
    } catch (_error) {
      // Sends the raw value; the backend validates it.
      parsedValue = value;
    }

    return parsedValue;
  }

  /**
   * Creates a type-correct object from the attribute list, that can be used for communication with the backend
   * @param attributes The results from a form
   */
  parseAttributesToCorrectTypes(attributes: FormAttributeResult[]): InstanceAttributeModel {
    const attributesTypeCorrect = Object.assign(
      {},
      ...attributes.map((attribute) => {
        return {
          [attribute.name]: this.ensureAttributeType(attribute.value, attribute.type),
        };
      })
    );

    return attributesTypeCorrect;
  }

  /**
   * Calculates the difference between the current attributes of an instance versus the updates (from a form)
   * This is required because in the PATCH update instance method, only the changed attributes should be sent
   * @param attributesAfterChanges The attributes with the changes
   * @param originalAttributes The attributes to compare to
   */
  calculateDiff(
    attributesAfterChanges: InstanceAttributeModel,
    originalAttributes: InstanceAttributeModel | null
  ): InstanceAttributeModel {
    if (!originalAttributes) {
      return attributesAfterChanges;
    }

    // Merges into the original attributes, so a nested embedded entity with one changed attribute is
    // sent whole: a partial nested update may be invalid or drop the nested attributes it leaves out.
    const richDiff = cloneDeep(originalAttributes);

    merge(richDiff, attributesAfterChanges);
    // Leaves out attributes that go from undefined to null; a set value changed to null is kept.
    const changedAttributeNames = Object.keys(richDiff).filter(
      (attributeName) =>
        !(originalAttributes[attributeName] === undefined && richDiff[attributeName] === null) &&
        !isEqual(richDiff[attributeName], originalAttributes[attributeName])
    );
    const updatedAttributes = {};

    for (const attribute of changedAttributeNames) {
      updatedAttributes[attribute] = richDiff[attribute];
    }

    return updatedAttributes;
  }
}

export function toOptionalBoolean(value?: string | null | boolean): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }

  if (value?.toLocaleLowerCase() === "true") {
    return true;
  } else if (value?.toLocaleLowerCase() === "false") {
    return false;
  } else {
    return null;
  }
}
