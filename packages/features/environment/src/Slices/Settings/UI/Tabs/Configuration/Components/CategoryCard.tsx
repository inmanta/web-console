import React from "react";
import { Card, CardHeader, CardTitle, Content, Divider, Title } from "@patternfly/react-core";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { getCategoryDescription, getCategoryTitle, getOrderedSettings } from "../helpers";
import { InputRow } from "./InputRow";

interface Props {
  category: string;
  infos: EnvironmentSettings.InputInfo[];
  draftValues: EnvironmentSettings.ValuesMap;
  isSaving: boolean;
}

/**
 * A card with the title and description of a settings category, and a row per setting.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} category - The category, which the server sends as the `section` of its settings.
 *  @prop {InputInfo[]} infos - The settings to show in this category.
 *  @prop {ValuesMap} draftValues - The draft value of every setting, which some settings are
 *    validated against.
 *  @prop {boolean} isSaving - Whether the unsaved changes are being saved, which disables editing.
 * @returns {React.FC<Props>} The category card.
 */
export const CategoryCard: React.FC<Props> = ({ category, infos, draftValues, isSaving }) => {
  const description = getCategoryDescription(category);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Title headingLevel="h2" size="lg">
            {getCategoryTitle(category)}
          </Title>
        </CardTitle>
        {description !== null && <Content component="p">{description}</Content>}
      </CardHeader>
      {getOrderedSettings(infos).map((info) => (
        <React.Fragment key={info.name}>
          <Divider />
          <InputRow info={info} draftValues={draftValues} isDisabled={info.protected || isSaving} />
        </React.Fragment>
      ))}
    </Card>
  );
};
