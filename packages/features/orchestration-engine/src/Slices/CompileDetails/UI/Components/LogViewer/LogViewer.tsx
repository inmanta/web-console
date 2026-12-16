import React, { useState, useRef } from "react";
import {
  Button,
  Icon,
  Label,
  MenuToggle,
  Select,
  SelectList,
  SelectOption,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
  Tooltip,
  Flex,
  FlexItem,
} from "@patternfly/react-core";
import { DownloadIcon, ExclamationCircleIcon, PauseIcon, PlayIcon } from "@patternfly/react-icons";
import { LogViewerSearch, LogViewer as PFLogViewer } from "@patternfly/react-log-viewer";
import { words } from "@inmanta/web-console-core";

export interface LogViewerData {
  data: string[];
  id: string;
  name: string;
  duration: string;
  failed: boolean;
}

interface LogViewerProps {
  logs: LogViewerData[];
  defaultSelected?: string;
}

/**
 * LogViewer component displays logs with a dropdown to select log parts and a download button.
 * Uses PatternFly's LogViewer for rendering logs.
 *
 * @prop {LogViewerData[]} logs - Array of log objects, each with data, id, name, duration, and failed status.
 * @prop {string} defaultSelected - The id of the log to select by default.
 *
 * @note If the defaultSelected log is not found in the logs array, the last log will be selected.
 *
 * @returns {React.FC<LogViewerProps>} LogViewer component
 */
export const LogViewerComponent: React.FC<LogViewerProps> = ({ logs, defaultSelected }) => {
  const [selectedLogId, setSelectedLogId] = useState(
    defaultSelected || logs[logs.length - 1]?.id || ""
  );
  const [selectOpen, setSelectOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const logViewerRef = useRef<HTMLDivElement>(null);
  const isManualResume = useRef(false);

  const selectedLog = logs.find((log) => log.id === selectedLogId) || logs[0];
  const logText = selectedLog?.data?.join("\n") || "";

  const handleDownload = () => {
    const blob = new Blob([logText], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedLog?.name || "log"}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const toggle = (toggleRef) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setSelectOpen((open) => !open)}
      isExpanded={selectOpen}
    >
      {selectedLog?.failed && (
        <>
          <Icon status="danger">
            <ExclamationCircleIcon />
          </Icon>{" "}
        </>
      )}
      {selectedLog?.name || words("logViewer.selectLog")}
    </MenuToggle>
  );

  const selectOptions = logs.map((log) => (
    <SelectOption key={log.id} value={log.id} isSelected={selectedLogId === log.id}>
      <Flex alignItems={{ default: "alignItemsCenter" }} spaceItems={{ default: "spaceItemsSm" }}>
        {log.failed && (
          <FlexItem>
            <Icon status="danger">
              <ExclamationCircleIcon />
            </Icon>
          </FlexItem>
        )}
        <FlexItem>{log.name}</FlexItem>
      </Flex>
    </SelectOption>
  ));

  const handlePauseResume = () => {
    if (isPaused) {
      // Ignores the scroll events of the resume's own jump to the bottom, which would pause again.
      isManualResume.current = true;
      setTimeout(() => {
        isManualResume.current = false;
      }, 100);
    }
    setIsPaused(!isPaused);
  };

  const ControlButton = () => (
    <Button
      variant="link"
      onClick={handlePauseResume}
      icon={isPaused ? <PlayIcon /> : <PauseIcon />}
    >
      {isPaused ? words("logViewer.autoscroll.resume") : words("logViewer.autoscroll.pause")}
    </Button>
  );

  return (
    <PFLogViewer
      data={logText}
      hasLineNumbers
      innerRef={logViewerRef}
      height={500}
      isTextWrapped
      scrollToRow={isPaused ? undefined : logText.split("\n").length}
      onScroll={({ scrollOffsetToBottom }) => {
        if (!isManualResume.current && scrollOffsetToBottom > 1 && !isPaused) {
          setIsPaused(true);
        } else if (scrollOffsetToBottom <= 1 && isPaused) {
          setIsPaused(false);
        }
      }}
      toolbar={
        <Toolbar>
          <ToolbarContent>
            <ToolbarGroup>
              <ToolbarItem>
                <Select
                  toggle={toggle}
                  onOpenChange={setSelectOpen}
                  onSelect={(_event, selection) => {
                    setSelectedLogId(selection as string);
                    setSelectOpen(false);
                  }}
                  selected={selectedLogId}
                  isOpen={selectOpen}
                >
                  <SelectList>{selectOptions}</SelectList>
                </Select>
              </ToolbarItem>
              <ToolbarItem>
                <LogViewerSearch placeholder={words("logViewer.search")} minSearchChars={0} />
              </ToolbarItem>
              <ToolbarItem>
                <Label>{words("logViewer.duration")(selectedLog?.duration)}</Label>
              </ToolbarItem>
            </ToolbarGroup>
            <ToolbarGroup align={{ default: "alignEnd" }}>
              <ToolbarItem>
                <ControlButton />
              </ToolbarItem>
              <ToolbarItem>
                <Tooltip content={<div>{words("logViewer.download")}</div>} position="top">
                  <Button
                    onClick={handleDownload}
                    variant="plain"
                    aria-label={words("logViewer.download.aria")}
                  >
                    <DownloadIcon />
                  </Button>
                </Tooltip>
              </ToolbarItem>
            </ToolbarGroup>
          </ToolbarContent>
        </Toolbar>
      }
    />
  );
};
