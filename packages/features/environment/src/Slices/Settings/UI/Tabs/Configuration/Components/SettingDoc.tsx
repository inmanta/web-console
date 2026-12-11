import React, { useEffect, useState } from "react";
import {
  ExpandableSection,
  ExpandableSectionToggle,
  ExpandableSectionVariant,
} from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";

interface Props {
  name: string;
  doc: string;
  labelId: string;
}

/**
 * The doc of an environment setting, clamped to 2 lines, with a Show more toggle when the clamp
 * cuts off text.
 *
 * PatternFly's truncate section covers only half of this in each mode:
 * - With its built-in toggle, it hides the toggle when the text fits, but it names the doc region
 *   after the toggle. Repeated per setting, that fails the accessibility check.
 * - Detached, the region can be named by the setting's label, but PatternFly never hides the
 *   toggle, so Show more would show on docs that fit.
 * So the section is detached, and the resize observer below hides the toggle when the text fits.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} name - The name of the setting.
 *  @prop {string} doc - The doc of the setting.
 *  @prop {string} labelId - The id of the setting's label, which names the doc and its toggle.
 * @returns {React.FC<Props>} The doc.
 */
export const SettingDoc: React.FC<Props> = ({ name, doc, labelId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const contentId = `setting-${name}-doc`;
  const toggleId = `setting-${name}-doc-toggle`;

  useEffect(() => {
    const content = document.getElementById(contentId);

    if (content === null || isExpanded) {
      return;
    }

    const updateIsClamped = () => setIsClamped(content.scrollHeight > content.clientHeight);
    const resizeObserver = new ResizeObserver(updateIsClamped);

    updateIsClamped();
    resizeObserver.observe(content);

    return () => resizeObserver.disconnect();
  }, [contentId, isExpanded]);

  return (
    <>
      <ExpandableSection
        variant={ExpandableSectionVariant.truncate}
        truncateMaxLines={2}
        isDetached
        isExpanded={isExpanded}
        contentId={contentId}
        toggleId={labelId}
      >
        {doc}
      </ExpandableSection>
      {(isClamped || isExpanded) && (
        <ExpandableSectionToggle
          hasTruncatedContent
          isExpanded={isExpanded}
          onToggle={setIsExpanded}
          contentId={contentId}
          toggleId={toggleId}
          toggleAriaLabelledBy={`${toggleId} ${labelId}`}
        >
          {isExpanded
            ? words("settings.configuration.doc.showLess")
            : words("settings.configuration.doc.showMore")}
        </ExpandableSectionToggle>
      )}
    </>
  );
};
