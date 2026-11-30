import React, { useMemo } from "react";
import { DiffEditor as ReactMonacoDiffEditor, DiffEditorProps } from "@monaco-editor/react";
import styled from "styled-components";
import {
  MONACO_FONT_OPTIONS,
  MONACO_THEME_NAMES,
  defineMonacoThemes,
} from "../../Utils/monacoTheme";
import { useTheme } from "../DarkmodeOption";
import { MISSING_VALUE_STRIPES } from "./missingValueStripes";

/**
 * Monaco's diff editor with the console's Monaco theme and font, the ones CodeEditor uses.
 * PatternFly has no diff editor, so this sits next to CodeEditor. The lines one side lacks get
 * the stripes of a missing value, like a missing value in the attribute table of a resource diff.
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
 * Monaco's diff editor, with the stripes of a missing value on the lines one side lacks.
 *
 * @note This restyles Monaco's internal `.diagonal-fill` class, so check it when Monaco is upgraded.
 */
const StripedDiffEditor = styled(ReactMonacoDiffEditor)`
  .monaco-editor .diagonal-fill {
    ${MISSING_VALUE_STRIPES}
  }
`;
