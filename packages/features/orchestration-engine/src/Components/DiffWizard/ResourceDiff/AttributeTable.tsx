import React, { useMemo } from "react";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import {
  DiffSideLabels,
  EntryInfo,
} from "@inmanta/web-console-feature-orchestration-engine/Components/DiffWizard/types";
import { AttributeCells } from "./AttributeCells";
import { AttributeName } from "./AttributeName";
import { FileContentDiff } from "./FileContentDiff";
import { LongValueDiff } from "./LongValueDiff";
import { getAttributeGroups, isFileHash, isLongValue } from "./helpers";
import {
  ATTRIBUTE_TABLE_COLUMN_COUNT,
  DIFF_SIDES,
  DiffSide,
  FILE_ATTRIBUTE_TABLE_COLUMN_COUNT,
} from "./types";

interface Props extends DiffSideLabels {
  resourceId: string;
  entries: EntryInfo[];
  sidesWithValues: DiffSide[];
  isTableHeaderStuck: boolean;
}

/**
 * The attributes of one resource in a compact table with a column per side of the diff, its header
 * sticking to the top of the scrolling diff. It stays a table on small screens. The model's
 * attributes with short values come first, then those with long values, then the orchestrator
 * attributes under their own subheader, each sorted by name. Short values sit in the columns with
 * the changed part marked, and a side without values is striped. Long values and
 * file content get a line diff in a row under their name, which names its own sides, so without
 * short values the table has no column headers. A file resource gets an actions column, with the
 * kebab that loads its file content in the hash row.
 *
 * @props {Props} props - The component props
 *  @prop {string} resourceId - The id of the resource, which tells whether its hash is file content
 *  @prop {EntryInfo[]} entries - The attributes and their values on both sides
 *  @prop {DiffSide[]} sidesWithValues - The sides that hold values, both unless the resource is added or deleted
 *  @prop {string} fromLabel - The header of the column of the side the diff starts from
 *  @prop {string} toLabel - The header of the column of the side the diff goes to
 *  @prop {boolean} isTableHeaderStuck - Whether the diff is scrolled, so the header shows as stuck
 *
 * @returns {React.FC<Props>} The attribute table
 */
export const AttributeTable: React.FC<Props> = ({
  resourceId,
  entries,
  sidesWithValues,
  fromLabel,
  toLabel,
  isTableHeaderStuck,
}) => {
  const labels: Record<DiffSide, string> = { from: fromLabel, to: toLabel };
  const hasShortValues = entries.some(({ fromValue, toValue }) => !isLongValue(fromValue, toValue));
  const hasFileContent = entries.some(({ title }) => isFileHash(resourceId, title));
  const columnCount = hasFileContent
    ? FILE_ATTRIBUTE_TABLE_COLUMN_COUNT
    : ATTRIBUTE_TABLE_COLUMN_COUNT;
  const { modelAttributesWithShortValue, modelAttributesWithLongValue, orchestratorAttributes } =
    useMemo(() => getAttributeGroups(entries), [entries]);

  const renderAttributeRows = (attributeName: string, fromValue: string, toValue: string) => {
    if (isLongValue(fromValue, toValue)) {
      return (
        <>
          <Tr>
            <AttributeName scope="rowgroup" colSpan={columnCount}>
              {attributeName}
            </AttributeName>
          </Tr>
          <Tr>
            <Td colSpan={columnCount}>
              <LongValueDiff
                attributeName={attributeName}
                fromValue={fromValue}
                toValue={toValue}
                fromLabel={fromLabel}
                toLabel={toLabel}
              />
            </Td>
          </Tr>
        </>
      );
    }

    if (isFileHash(resourceId, attributeName)) {
      return (
        <FileContentDiff
          attributeName={attributeName}
          fromHash={fromValue}
          toHash={toValue}
          fromLabel={fromLabel}
          toLabel={toLabel}
          sidesWithValues={sidesWithValues}
        />
      );
    }

    return (
      <Tr>
        <AttributeCells
          attributeName={attributeName}
          fromValue={fromValue}
          toValue={toValue}
          sidesWithValues={sidesWithValues}
        />
        {hasFileContent && <Td />}
      </Tr>
    );
  };

  const renderAttribute = ({ title: attributeName, fromValue, toValue }: EntryInfo) => (
    <Tbody key={attributeName}>{renderAttributeRows(attributeName, fromValue, toValue)}</Tbody>
  );

  return (
    <Table
      variant="compact"
      gridBreakPoint=""
      role="table"
      isStickyHeaderBase
      isStickyHeaderStuck={isTableHeaderStuck}
      aria-label={words("desiredState.compare.attributes")(resourceId)}
    >
      {hasShortValues && (
        <Thead>
          <Tr>
            <Th width={20} isSubheader>
              {words("attribute")}
            </Th>
            {DIFF_SIDES.map((side) => (
              <Th key={side} width={40} isSubheader>
                {labels[side]}
              </Th>
            ))}
            {hasFileContent && <Th screenReaderText={words("actions")} />}
          </Tr>
        </Thead>
      )}
      {modelAttributesWithShortValue.map(renderAttribute)}
      {modelAttributesWithLongValue.map(renderAttribute)}
      {orchestratorAttributes.length > 0 && (
        <Tbody>
          <Tr>
            <Th scope="rowgroup" colSpan={columnCount} isSubheader>
              {words("resources.attributes.orchestratorGroup")}
            </Th>
          </Tr>
        </Tbody>
      )}
      {orchestratorAttributes.map(renderAttribute)}
    </Table>
  );
};
