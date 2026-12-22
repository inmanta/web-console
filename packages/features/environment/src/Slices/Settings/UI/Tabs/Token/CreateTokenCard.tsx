import React, { useState } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  ClipboardCopy,
  Content,
  ExpandableSection,
  Form,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  ToggleGroup,
  ToggleGroupItem,
} from "@patternfly/react-core";
import { useQueryClient } from "@tanstack/react-query";
import { ClientType, toggleValueInList, words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import {
  getTokensKey,
  useGenerateToken,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { DEFAULT_EXPIRY_SECONDS, ExpiryInput } from "./ExpiryInput";
import { formatClientTypes } from "./helpers";

const CLIENT_TYPES: ClientType[] = ["api", "compiler"];

interface Props {
  /** Called with the created token after each successful create. */
  onTokenCreated: (token: string) => void;
}

/**
 * The Create a token card of the Tokens tab: the expiry, the client types in a section that is
 * collapsed by default, and a button that creates the token. The created token is shown with a
 * copy button, and the registry of tokens is refreshed.
 *
 * @props {Props} props - The props of the component.
 *  @prop {(token: string) => void} onTokenCreated - Called with the created token after each
 *   successful create.
 * @returns {React.FC<Props>} The Create a token card.
 */
export const CreateTokenCard: React.FC<Props> = ({ onTokenCreated }) => {
  const client = useQueryClient();
  const { notifyError } = useAppAlert();
  const [clientTypes, setClientTypes] = useState<ClientType[]>(["api"]);
  const [expire, setExpire] = useState<number | null>(DEFAULT_EXPIRY_SECONDS);
  const [isExpiryValid, setIsExpiryValid] = useState(true);
  const [isClientTypesExpanded, setIsClientTypesExpanded] = useState(false);
  // undefined until a token is created in this card.
  const [createdToken, setCreatedToken] = useState<string | undefined>(undefined);
  const generateToken = useGenerateToken({
    onError: (error) => notifyError({ title: words("error"), message: error.message }),
    onSuccess: (response) => {
      setCreatedToken(response.data);
      onTokenCreated(response.data);
      client.invalidateQueries({ queryKey: getTokensKey.root() });
    },
  });

  const isClientTypeMissing = clientTypes.length === 0;
  const selectedClientTypes = CLIENT_TYPES.filter((clientType) => clientTypes.includes(clientType));

  const createToken = () => {
    setCreatedToken(undefined);
    generateToken.mutate({
      client_types: clientTypes,
      ...(expire !== null ? { expire } : {}),
    });
  };

  return (
    <Card
      id="settings-create-token"
      component="section"
      aria-labelledby="settings-create-token-title"
    >
      <CardHeader>
        <CardTitle component="h2" subtitle={words("settings.tabs.token.description")}>
          {words("settings.tabs.token.title")}
        </CardTitle>
      </CardHeader>
      <CardBody>
        <Form onSubmit={(event) => event.preventDefault()}>
          <ExpiryInput
            onChange={setExpire}
            onValidityChange={setIsExpiryValid}
            isDisabled={generateToken.isPending}
          />
          <ExpandableSection
            toggleText={words("settings.tabs.token.clientTypes.summary")(
              formatClientTypes(selectedClientTypes)
            )}
            isExpanded={isClientTypesExpanded}
            onToggle={(_event, isExpanded) => setIsClientTypesExpanded(isExpanded)}
          >
            <FormGroup>
              <ToggleGroup aria-label={words("settings.tabs.token.clientTypes")}>
                {CLIENT_TYPES.map((clientType) => (
                  <ToggleGroupItem
                    key={clientType}
                    text={words(`settings.tabs.token.clientTypes.${clientType}`)}
                    isSelected={clientTypes.includes(clientType)}
                    onChange={() => setClientTypes(toggleValueInList(clientType, clientTypes))}
                    isDisabled={generateToken.isPending}
                  />
                ))}
              </ToggleGroup>
              <FormHelperText>
                <HelperText>
                  {isClientTypeMissing ? (
                    <HelperTextItem variant="error">
                      {words("settings.tabs.token.clientTypes.required")}
                    </HelperTextItem>
                  ) : (
                    <HelperTextItem>
                      {words("settings.tabs.token.clientTypes.description")}
                    </HelperTextItem>
                  )}
                </HelperText>
              </FormHelperText>
            </FormGroup>
          </ExpandableSection>
          <ActionList>
            <ActionListItem>
              <Button
                variant="primary"
                onClick={createToken}
                isDisabled={!isExpiryValid || isClientTypeMissing}
                isLoading={generateToken.isPending}
              >
                {words("settings.tabs.token.create")}
              </Button>
            </ActionListItem>
          </ActionList>
          {createdToken !== undefined && (
            <Alert isInline variant="success" title={words("settings.tabs.token.created.title")}>
              <ClipboardCopy
                isReadOnly
                isCode
                hoverTip={words("copy")}
                clickTip={words("copy.feedback")}
                textAriaLabel={words("settings.tabs.token.created.title")}
              >
                {createdToken}
              </ClipboardCopy>
              <Content component="small">{words("settings.tabs.token.created.hint")}</Content>
            </Alert>
          )}
        </Form>
      </CardBody>
    </Card>
  );
};
