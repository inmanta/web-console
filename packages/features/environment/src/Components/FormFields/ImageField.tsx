import React, { useRef, useState } from "react";
import {
  Button,
  Flex,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
} from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { ImageHelper } from "@inmanta/web-console-core/Common";
import { EnvironmentIcon } from "@inmanta/web-console-ui/Components/EnvironmentIcon";
import { getImageError } from "./helpers";

interface Props {
  label: string;
  isRequired?: boolean;
  value: string;
  onChange: (value: string) => void;
}

const ACCEPTED_IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/svg+xml";

/**
 * The icon field of the environment forms: the current icon, or the Inmanta logo, with a button to
 * upload a new image and one to remove the icon.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} label - The label of the field.
 *  @prop {boolean} [isRequired] - Whether the field is required.
 *  @prop {string} value - The icon as a data URL without the "data:" scheme, or "" for none.
 *  @prop {(value: string) => void} onChange - Called with the new icon, without the "data:" scheme, or "".
 * @returns {React.FC<Props>} The icon field.
 */
export const ImageField: React.FC<Props> = ({ label, isRequired, value, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const readFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    // Lets the same file be picked again after it was removed.
    event.target.value = "";

    if (!file) {
      return;
    }

    const imageError = getImageError(file);

    setError(imageError);

    if (imageError !== null) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => onChange(ImageHelper.stripDataScheme(String(reader.result)));
    reader.onerror = () => setError(words("error.image.unknown")(file.name));
    reader.readAsDataURL(file);
  };

  return (
    <FormGroup fieldId={label} label={label} isRequired={isRequired}>
      <Flex alignItems={{ default: "alignItemsCenter" }} spaceItems={{ default: "spaceItemsLg" }}>
        <EnvironmentIcon
          size="lg"
          isBordered
          icon={value ? ImageHelper.addDataScheme(value) : undefined}
        />
        <Flex spaceItems={{ default: "spaceItemsXs" }}>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            {words("environment.icon.upload")}
          </Button>
          {value && (
            <Button
              variant="link"
              onClick={() => {
                setError(null);
                onChange("");
              }}
            >
              {words("environment.icon.remove")}
            </Button>
          )}
        </Flex>
      </Flex>
      <input
        ref={fileInputRef}
        id={label}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={readFile}
        hidden
      />
      {error && (
        <FormHelperText>
          <HelperText>
            <HelperTextItem variant="error">{error}</HelperTextItem>
          </HelperText>
        </FormHelperText>
      )}
    </FormGroup>
  );
};
