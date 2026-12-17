import React, { useMemo } from "react";
import { DiffEditor as ReactMonacoDiffEditor, DiffEditorProps } from "@monaco-editor/react";
import styled from "styled-components";
import { MISSING_VALUE_STRIPES_COLOR } from "../../Utils/missingValueStripes";
import {
  MONACO_FONT_OPTIONS,
  MONACO_THEME_NAMES,
  defineMonacoThemes,
} from "../../Utils/monacoTheme";
import { useTheme } from "../DarkmodeOption";

/**
 * Monaco's diff editor with the console's Monaco theme and font, the ones CodeEditor uses.
 * PatternFly has no diff editor, so this sits next to CodeEditor. The lines one side lacks get
 * the stripes of `MISSING_VALUE_STRIPES`.
 *
 * @prop {DiffEditorProps} props - Monaco's DiffEditor props, except the theme. Options are added
 *   on top of the font options.
 */
export const DiffEditor: React.FC<Omit<DiffEditorProps, "theme">> = ({
  options,
  beforeMount,
  ...props
}) => {
  const { theme } = useTheme();
  const editorOptions = useMemo(() => ({ ...MONACO_FONT_OPTIONS, ...options }), [options]);

  return (
    <StripedDiffEditor
      {...props}
      theme={MONACO_THEME_NAMES[theme]}
      options={editorOptions}
      beforeMount={(monaco) => {
        defineMonacoThemes(monaco.editor);
        beforeMount?.(monaco);
      }}
    />
  );
};

/**
 * Monaco's diff editor, with the color of a missing value in its `diffEditor.diagonalFill` theme
 * color. It is set through the CSS variable, since Monaco themes only take static colors.
 */
const StripedDiffEditor = styled(ReactMonacoDiffEditor)`
  .monaco-editor {
    --vscode-diffEditor-diagonalFill: ${MISSING_VALUE_STRIPES_COLOR.var};
  }
`;
