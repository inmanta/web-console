import React, { useState } from "react";
import { CodeEditor as PFCodeEditor, CodeEditorProps } from "@patternfly/react-code-editor";
import {
  MONACO_FONT_OPTIONS,
  MONACO_THEME_NAMES,
  defineMonacoThemes,
} from "../../Utils/monacoTheme";
import {
  CodeEditorCopyControl,
  CodeEditorHeightToggleControl,
  CodeEditorRawCopyControl,
} from "../CodeEditorControls";
import { useTheme } from "../DarkmodeOption";
import { getAutoHeight } from "./helpers";

type Props = Omit<CodeEditorProps, "isDarkTheme" | "isHighContrastTheme" | "ref"> & {
  rawValue?: string;
};

/**
 * Shared, console-wide code editor: a thin wrapper around the PatternFly (Monaco)
 * CodeEditor that applies our common preset: the console's Monaco theme and font, copy +
 * download controls, and content-sized height with an expand toggle. Read-only by default; pass
 * `isReadOnly={false}` + `onChange` to edit. All other PF props pass through.
 *
 * @prop {string} [rawValue] - The original, un-formatted string behind a pretty-printed
 *   `code` (e.g. the compact JSON/XML an attribute was stored as). When provided and
 *   different from `code`, an extra "copy raw value" control appears alongside the copy
 *   button. Omit it when the displayed code already is the raw form.
 *
 * @note Two props deviate from PF's semantics:
 * - `isCopyEnabled` (default `true`) is *intercepted*, not forwarded: it toggles
 *   our http-safe {@link CodeEditorCopyControl} instead of PF's built-in copy,
 *   which relies on `navigator.clipboard` and breaks on http origins. When a
 *   `rawValue` is passed, a second {@link CodeEditorRawCopyControl} appears next
 *   to it, copying that original string instead of the formatted view.
 * - `isDownloadEnabled` defaults to `true` here (PF defaults it to `false`).
 */
export const CodeEditor: React.FC<Props> = ({
  code = "",
  language,
  height,
  isReadOnly = true,
  isDownloadEnabled = true,
  isCopyEnabled = true,
  isLanguageLabelVisible,
  rawValue,
  editorProps,
  options,
  ...rest
}) => {
  const { theme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const isAutoHeight = height === undefined;
  const resolvedHeight = isAutoHeight ? getAutoHeight(code, isExpanded) : height;

  const showRawCopy = isCopyEnabled && rawValue !== undefined && rawValue !== code;

  const hasControls = isCopyEnabled || isAutoHeight;
  const customControls = hasControls ? (
    <>
      {isCopyEnabled && <CodeEditorCopyControl value={code} />}
      {showRawCopy && <CodeEditorRawCopyControl rawValue={rawValue} />}
      {isAutoHeight && (
        <CodeEditorHeightToggleControl
          isExpanded={isExpanded}
          onToggle={() => setIsExpanded(!isExpanded)}
        />
      )}
    </>
  ) : undefined;

  return (
    <PFCodeEditor
      // Remount on toggle so Monaco re-layouts to the new height.
      key={isAutoHeight ? String(isExpanded) : undefined}
      code={code}
      language={language}
      height={resolvedHeight}
      isReadOnly={isReadOnly}
      isDownloadEnabled={isDownloadEnabled}
      isLanguageLabelVisible={isLanguageLabelVisible ?? language !== undefined}
      customControls={customControls}
      options={{ ...MONACO_FONT_OPTIONS, ...options }}
      // PF picks its own theme, but lets editorProps override it.
      editorProps={{
        ...editorProps,
        theme: MONACO_THEME_NAMES[theme],
        beforeMount: (monaco) => {
          defineMonacoThemes(monaco.editor);
          editorProps?.beforeMount?.(monaco);
        },
      }}
      {...rest}
    />
  );
};
