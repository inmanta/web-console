import React from "react";
import { Divider, DrawerHead, Flex, FlexItem, Skeleton } from "@patternfly/react-core";
import { Table, Tbody, Td, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { PreviousNextButtons } from "@inmanta/web-console-ui/Components/PreviousNextButtons";

const ATTRIBUTE_ROW_COUNT = 4;

/**
 * The diff pane while the diff loads: the same header as the pane, with loading placeholders for
 * the status, the name and the full id and its Previous and Next shown but disabled, above
 * placeholder rows for the diff, whose layout depends on the resource.
 *
 * @returns {React.FC} The loading diff pane
 */
export const DiffPaneSkeleton: React.FC = () => (
  <>
    <DrawerHead>
      <Flex direction={{ default: "column" }} gap={{ default: "gapSm" }}>
        <Flex
          gap={{ default: "gapMd" }}
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem flex={{ default: "flexNone" }}>
            <Skeleton
              fontSize="sm"
              width="5rem"
              screenreaderText={words("desiredState.compare.loading.diff")}
            />
          </FlexItem>
          <FlexItem flex={{ default: "flex_1" }}>
            <Skeleton fontSize="lg" width="50%" />
          </FlexItem>
          <FlexItem flex={{ default: "flexNone" }}>
            <PreviousNextButtons onPrevious={null} onNext={null} />
          </FlexItem>
        </Flex>
        <Skeleton height="20px" width="70%" />
      </Flex>
    </DrawerHead>
    <Divider />
    {/* Hidden from screen readers, which hear the loading text of the header instead. */}
    <Table variant="compact" gridBreakPoint="" aria-hidden>
      <Tbody>
        {Array.from({ length: ATTRIBUTE_ROW_COUNT }, (_value, index) => (
          <Tr key={index}>
            <Td width={20}>
              <Skeleton fontSize="sm" width="70%" />
            </Td>
            <Td width={40}>
              <Skeleton fontSize="sm" width="80%" />
            </Td>
            <Td width={40}>
              <Skeleton fontSize="sm" width="80%" />
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  </>
);
