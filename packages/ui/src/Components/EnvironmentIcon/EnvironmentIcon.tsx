import React from "react";
import { Avatar, AvatarProps } from "@patternfly/react-core";
import fallBackImage from "@images/inmanta-wings.svg";

interface Props {
  icon?: string;
  size?: AvatarProps["size"];
  isBordered?: boolean;
}

/**
 * The icon of an environment, or the Inmanta logo when the environment has none. Without a size,
 * it is drawn at 20px to fit in a menu item.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} [icon] - The environment's icon as a data URL. Falls back to the Inmanta logo.
 *  @prop {AvatarProps["size"]} [size] - The PatternFly avatar size. Without it the icon is 20px.
 *  @prop {boolean} [isBordered] - Whether the avatar has a border around the icon.
 * @returns {React.FC<Props>} The environment icon.
 */
export const EnvironmentIcon: React.FC<Props> = ({ icon, size, isBordered }) => (
  <Avatar
    src={icon ?? fallBackImage}
    alt="Environment icon"
    size={size}
    isBordered={isBordered}
    style={size ? undefined : { height: "20px", width: "20px", display: "block" }}
  />
);
