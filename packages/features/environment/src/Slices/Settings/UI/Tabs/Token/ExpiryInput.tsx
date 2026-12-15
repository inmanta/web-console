import React, { useState } from "react";
import { Flex, FlexItem, FormGroup, FormSelect, FormSelectOption } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { resolveUnitConfig } from "@inmanta/web-console-core/Domain/Unit";
import { UnitFormInput } from "@inmanta/web-console-ui/Components/UnitInput";

const ONE_HOUR_SECONDS = 60 * 60;
const ONE_DAY_SECONDS = 24 * ONE_HOUR_SECONDS;

// The lifetime preselected for a new token.
export const DEFAULT_EXPIRY_SECONDS = 7 * ONE_DAY_SECONDS;

// The preset lifetimes in seconds, in the order of the select.
const EXPIRY_PRESETS = [
  { seconds: ONE_HOUR_SECONDS, label: () => words("settings.tabs.token.expiry.oneHour") },
  { seconds: ONE_DAY_SECONDS, label: () => words("settings.tabs.token.expiry.oneDay") },
  { seconds: DEFAULT_EXPIRY_SECONDS, label: () => words("settings.tabs.token.expiry.sevenDays") },
  { seconds: 30 * ONE_DAY_SECONDS, label: () => words("settings.tabs.token.expiry.thirtyDays") },
  { seconds: 365 * ONE_DAY_SECONDS, label: () => words("settings.tabs.token.expiry.oneYear") },
];

// The select values of the choices that are not a preset lifetime.
const NEVER = "";
const CUSTOM = "custom";

// A duration in seconds, shown in days until the user picks another unit.
const CUSTOM_CONFIG_RESULT = resolveUnitConfig({ web_unit: "s", web_unit_display: "d" }, "int");

if (!CUSTOM_CONFIG_RESULT.ok) {
  throw new Error(CUSTOM_CONFIG_RESULT.reason);
}

const CUSTOM_CONFIG = CUSTOM_CONFIG_RESULT.config;

interface Props {
  onChange(value: number | null): void;
  onValidityChange(isValid: boolean): void;
  isDisabled: boolean;
}

/**
 * The Expires after field of the create-token form: preset lifetimes, Never, and a custom amount
 * with a unit. The custom amount starts blank each time Custom is picked, and a blank amount is
 * invalid: Never is the choice for a token that never expires.
 *
 * @props {Props} props - The props of the component.
 *  @prop {function} onChange - Called with the lifetime in seconds, or null when the token
 *    never expires or the custom amount is blank or invalid.
 *  @prop {function} onValidityChange - Called with false while the custom amount is blank or
 *    invalid, and with true once it is valid or another choice is picked.
 *  @prop {boolean} isDisabled - Whether the inputs are disabled.
 * @returns {React.FC<Props>} The expiry input.
 */
export const ExpiryInput: React.FC<Props> = ({ onChange, onValidityChange, isDisabled }) => {
  const [choice, setChoice] = useState(String(DEFAULT_EXPIRY_SECONDS));

  const selectChoice = (value: string) => {
    setChoice(value);
    onChange(value === NEVER || value === CUSTOM ? null : Number(value));
    onValidityChange(value !== CUSTOM);
  };

  const changeCustomAmount = (seconds: number | bigint | null) => {
    onChange(seconds === null ? null : Number(seconds));
    onValidityChange(seconds !== null);
  };

  return (
    <Flex alignItems={{ default: "alignItemsFlexStart" }}>
      <FlexItem>
        <FormGroup label={words("settings.tabs.token.expiry")} fieldId="token-expiry">
          <FormSelect
            id="token-expiry"
            value={choice}
            onChange={(_event, value) => selectChoice(value)}
            isDisabled={isDisabled}
          >
            {EXPIRY_PRESETS.map((preset) => (
              <FormSelectOption
                key={preset.seconds}
                value={String(preset.seconds)}
                label={preset.label()}
              />
            ))}
            <FormSelectOption value={NEVER} label={words("settings.tabs.token.expiry.never")} />
            <FormSelectOption value={CUSTOM} label={words("settings.tabs.token.expiry.custom")} />
          </FormSelect>
        </FormGroup>
      </FlexItem>
      {choice === CUSTOM && (
        <FlexItem>
          <UnitFormInput
            attributeName="token-expiry-custom"
            label={words("settings.tabs.token.expiry.customLifetime")}
            attributeValue={null}
            isOptional={false}
            config={CUSTOM_CONFIG}
            bounds={{ gt: 0 }}
            shouldBeDisabled={isDisabled}
            handleInputChange={changeCustomAmount}
          />
        </FlexItem>
      )}
    </Flex>
  );
};
