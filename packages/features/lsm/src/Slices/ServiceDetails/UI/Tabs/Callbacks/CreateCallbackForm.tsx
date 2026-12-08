import React, { useState } from "react";
import { TextInput, Button, SelectOptionProps } from "@patternfly/react-core";
import { ExpandableRowContent, Tbody, Td, Tr } from "@patternfly/react-table";
import { useQueryClient } from "@tanstack/react-query";
import styled from "styled-components";
import {
  LogLevelsList,
  EventTypesList,
  LogLevelString,
  EventType,
  words,
} from "@inmanta/web-console-core";
import {
  useCreateCallback,
  getCallbackKey,
} from "@inmanta/web-console-core/Queries/Slices/Callback";
import { AppAlert } from "@inmanta/web-console-ui/Components/AppAlert";
import { MultiTextSelect } from "@inmanta/web-console-ui/Components/MultiTextSelect";
import { SingleTextSelect } from "@inmanta/web-console-ui/Components/SingleTextSelect";

interface Props {
  serviceName: string;
  numberOfColumns: number;
}

/**
 * CreateCallbackForm component
 * Provides a form for creating new callbacks.
 * It allows users to input callback URL, ID, log level, and event types, and handles the creation
 * of callbacks through the API.
 *
 * @props {Props} props - The props of the component.
 * @prop {string} serviceName  - The entity associated with the callback
 * @prop {number} numberOfColumns - The number of columns in the parent table for proper layout
 *
 * @returns {React.FC<Props>} The rendered Component to create a callback.
 */
export const CreateCallbackForm: React.FC<Props> = ({ serviceName, numberOfColumns }) => {
  const client = useQueryClient();
  const [url, setUrl] = useState<string | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [logLevel, setLogLevel] = useState<string | null>(null);
  const [eventTypes, setEventTypes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const logOptions: SelectOptionProps[] = LogLevelsList.map((option) => {
    return { value: option, children: option };
  });

  const { mutate } = useCreateCallback({
    onError: (error) => {
      setError(error.message);
    },
    onSuccess: () => {
      //invalidate the get_callbacks query to update the list
      client.invalidateQueries({
        queryKey: getCallbackKey.root(),
      });
      setUrl(null);
      setId(null);
      setLogLevel(null);
      setEventTypes([]);
    },
  });

  /**
   * Handles the creation of a new callback.
   * This function gather the input data and calls the mutation function to create a callback.
   * It resets the error state before attempting to create the callback.
   */
  const onCreate = () => {
    setError(null);
    mutate({
      callback_url: url || "",
      callback_id: id || undefined,
      service_entity: serviceName,
      minimal_log_level: logLevel === null ? undefined : (logLevel as LogLevelString),
      event_types: eventTypes.length <= 0 ? undefined : (eventTypes as EventType[]),
    });
  };

  const onSelect = (selected) => {
    if (eventTypes.includes(selected)) {
      setEventTypes(eventTypes.filter((value) => value !== selected));
    } else {
      setEventTypes([...eventTypes, selected]);
    }
  };

  return (
    <Tbody>
      <Tr>
        <Td />
        <Td className="pf-v6-c-inline-edit__input">
          <TextInput
            aria-label="callbackUrl"
            value={url || ""}
            type="text"
            onChange={(_event, val) => setUrl(val)}
          />
        </Td>
        <Td className="pf-v6-c-inline-edit__input">
          <TextInput
            aria-label="callbackId"
            value={id || ""}
            type="text"
            onChange={(_event, val) => setId(val)}
          />
        </Td>
        <Td className="pf-v6-c-inline-edit__input">
          <SingleTextSelect
            options={logOptions}
            selected={logLevel}
            setSelected={setLogLevel}
            toggleAriaLabel="MinimalLogLevel"
          />
        </Td>
        <StyledTd className="pf-v6-c-inline-edit__input">
          <MultiTextSelect
            selected={eventTypes}
            setSelected={onSelect}
            placeholderText="Select Event Types"
            toggleAriaLabel="EventTypes"
            hasChips
            options={EventTypesList.map((option) => {
              return {
                value: option,
                children: option,
                isSelected: eventTypes.includes(option),
              };
            })}
          />
        </StyledTd>
        <Td>
          <Button variant="secondary" onClick={onCreate}>
            {words("catalog.callbacks.add")}
          </Button>
        </Td>
      </Tr>
      {error && (
        <Tr isExpanded={!!error}>
          <Td colSpan={numberOfColumns}>
            <ExpandableRowContent>
              <AppAlert
                title={words("error")}
                isInline
                message={error}
                onClose={() => setError("")}
                testId="Alert Danger"
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

const StyledTd = styled(Td)`
  &&& {
    vertical-align: inherit;
  }
`;
