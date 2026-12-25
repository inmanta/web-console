import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertVariant, FlexItem, Form } from "@patternfly/react-core";
import { v4 as uuidv4 } from "uuid";
import { Field, InstanceAttributeModel, words } from "@inmanta/web-console-core";
import { sanitizeAttributes } from "@inmanta/web-console-core/Common";
import {
  createFormState,
  CreateModifierHandler,
  FieldCreator,
} from "@inmanta/web-console-core/FormState";
import { SuggestionVariables } from "@inmanta/web-console-core/FormState/Suggestions";
import { set } from "@inmanta/web-console-core/Language/collection";
import { AppAlert } from "@inmanta/web-console-ui/Components/AppAlert";
import { FieldInput } from "@inmanta/web-console-ui/Components/FieldInputs";
import { ServiceEntityShape } from "../Data/ServiceEntityShape";
import { ComposerContext } from "../Data/context";

/** The kinds of fields that are typed in, so each change is a key press. */
const TYPED_FIELD_KINDS = new Set<Field["kind"]>(["Text", "Textarea", "Unit", "Dict"]);

interface Props {
  activeShape: ServiceEntityShape;
  isDisabled: boolean;
}

/**
 * `EntityForm` is a React functional component that renders a form for a service entity.
 * The form fields are created based on the attributes of the service model.
 * Unlike the InstanceForm, this is a sub-form and doesn't have the embedded/inter-service-relation form elements
 *
 * When the form is submitted, the attributes are updated on the shape and the sanitizedAttrs are updated.
 *
 * @props {Props} props - The properties passed to the component.
 * @prop {ServiceEntityShape} activeShape - The shape being edited.
 * @prop {boolean} isDisabled - A flag that indicates whether the form is disabled.
 *
 * @returns {React.FC<Props>} The EntityForm component.
 */
export const EntityForm: React.FC<Props> = ({ activeShape, isDisabled }) => {
  const { canvasState, setCanvasState, history } = useContext(ComposerContext);
  const { record, restoreCount } = history;
  const [formState, setFormState] = useState<InstanceAttributeModel>({});
  const [fields, setFields] = useState<Field[] | null>(null);
  const [originalState, setOriginalState] = useState<InstanceAttributeModel>({});
  const [isDirty, setIsDirty] = useState(false);
  const [currentShapeId, setCurrentShapeId] = useState<string | null>(null);

  // Leaves out formState: auto-save replaces canvasState on every edit, so it is already live.
  const suggestionVariables: SuggestionVariables = useMemo(
    () => activeShape.getSuggestionVariables(canvasState),
    [activeShape, canvasState]
  );

  /**
   * function to update the state within the form.
   *
   * @param {string} path - The path within the form state to update.
   * @param {unknown} value - The new value to set at the specified path.
   * @param {boolean} [multi] - Optional flag indicating if the update is for an array of values.
   * @returns {void}
   */
  const getUpdate = (path: string, value: unknown, multi = false): void => {
    if (!fields) {
      return;
    }

    if (!isDirty) {
      setIsDirty(true);
    }

    // Merges further typing in the same text field into one undo step.
    const field = fields.find((candidate) => candidate.name === path);
    const isTyping = !!field && TYPED_FIELD_KINDS.has(field.kind);

    record(isTyping ? `attributes:${activeShape.id}:${path}` : undefined);

    if (multi) {
      setFormState((prev) => {
        const clone = { ...prev };
        let selection = (clone[path] as string[]) || [];

        if (selection.includes(value as string)) {
          selection = selection.filter((item) => item !== (value as string));
        } else {
          selection.push(value as string);
        }

        set(clone, path, selection);

        return clone;
      });
    } else {
      setFormState((prev) => {
        const clone = { ...prev };

        set(clone, path, value);

        return clone;
      });
    }
  };

  /**
   * Creates fields for the entity form using the FieldCreator class and sets them in the state.
   *
   * @returns {void}
   */
  const createFieldsAndState = useCallback(() => {
    const serviceModel = activeShape.serviceModel;
    const instanceAttributes = activeShape.getSanitizedAttributes() || {};

    const isInEditMode = !activeShape.isNew;
    const fieldCreator = new FieldCreator(new CreateModifierHandler(), isInEditMode);
    const selectedFields = fieldCreator.attributesToFields(serviceModel.attributes || []);

    setFields(selectedFields.map((field) => ({ ...field, id: uuidv4() })));
    const mergedAttributes = { ...createFormState(selectedFields), ...instanceAttributes };
    setFormState(mergedAttributes);
    setOriginalState(mergedAttributes);
    setIsDirty(false);
    setCurrentShapeId(String(activeShape.id));
  }, [activeShape]);

  /**
   * Handles the save action for the form.
   * Updates the shape's attributes and sanitizedAttrs, which re-renders the canvas
   * and its validation.
   *
   * @param {InstanceAttributeModel} updatedFormState - The updated form state to save.
   * @returns {void}
   */
  const onSave = useCallback(
    (updatedFormState: InstanceAttributeModel) => {
      if (fields) {
        const sanitizedAttrs = sanitizeAttributes(fields, updatedFormState);

        activeShape.updateAttributes(updatedFormState);

        activeShape.sanitizedAttrs = sanitizedAttrs;

        setCanvasState((prev) => {
          const updated = new Map(prev);
          updated.set(String(activeShape.id), activeShape);

          return updated;
        });
      }
    },
    [activeShape, fields, setCanvasState]
  );

  useEffect(() => {
    if (String(activeShape.id) !== currentShapeId) {
      createFieldsAndState();
    }
  }, [activeShape.id, currentShapeId, createFieldsAndState]);

  // Loads the shape's attributes again after an undo or redo, keeping the fields as they are.
  const loadedRestoreCount = useRef(restoreCount);

  useEffect(() => {
    if (loadedRestoreCount.current === restoreCount || !fields) {
      return;
    }
    loadedRestoreCount.current = restoreCount;
    setFormState({ ...createFormState(fields), ...activeShape.getSanitizedAttributes() });
    setIsDirty(false);
  }, [restoreCount, fields, activeShape]);

  // Auto-saves only while the active shape is the initialized one: onSave can already see the
  // new activeShape while formState and isDirty still hold the previous shape's values.
  useEffect(() => {
    if (isDirty && formState && currentShapeId === String(activeShape.id)) {
      onSave(formState);
    }
  }, [formState, isDirty, onSave, currentShapeId, activeShape.id]);

  return (
    <>
      {fields && fields.length <= 0 && (
        <AppAlert
          title={words("instanceComposer.formModal.noAttributes")}
          variant={AlertVariant.info}
          isInline
        />
      )}
      <FlexItem flex={{ default: "flex_1" }}>
        <Form
          data-testid="entity-form"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          {fields &&
            fields.map((field) => (
              <FieldInput
                originalState={originalState}
                key={field.id}
                field={{
                  ...field,
                  isDisabled: isDisabled || field.isDisabled,
                }}
                formState={formState}
                getUpdate={getUpdate}
                path={null}
                suggestions={field.suggestion}
                suggestionVariables={suggestionVariables}
              />
            ))}
        </Form>
      </FlexItem>
    </>
  );
};
