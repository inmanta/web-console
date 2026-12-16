import { createGlobalStyle } from "styled-components";
import { MarkdownStyles } from "./MarkdownStyles";
import "highlight.js/styles/github.css";

export const GlobalStyles = createGlobalStyle`
  html {
    --pf-v5-chart-donut--label--title--Fill: var(--pf-t--global--text--color--subtle);
    --pf-v5-chart-global--label--Fill: var(--pf-t--global--text--color--regular);
  }

  /* Removes the stray scrollbar that shows while a banner is present. */
  html,
  body,
  #root {
    height: 100%;
  }

  /* Aligns the PF 6 file upload's inline padding with the other form controls. */
  .pf-v6-c-file-upload {
    padding-inline-start: var(--pf-v6-c-form-control--PaddingInlineStart);
    padding-inline-end: var(--pf-v6-c-form-control--PaddingInlineEnd);
  }

  /* Centers row content: PF 6 rows inherit the user agent's "top" vertical-align. */
  tbody tr {
    vertical-align: middle;
  }

  /**
   * Add the .danger class to the table row to apply the danger color to the row.
   **/
  .pf-v6-c-table tr:where(.danger) {
    background-color: var(--pf-t--global--color--nonstatus--red--default);
    &.pf-m-clickable {
      background-color: var(--pf-t--global--color--nonstatus--red--default);
    }
    &.pf-m-selected {
      background-color: var(--pf-t--global--color--nonstatus--red--clicked);
    }
    &:hover {
      background-color: var(--pf-t--global--color--nonstatus--red--hover);
    }
  }

  /**
   * Add the .warning class to the table row to apply the warning color to the row.
   **/
  .pf-v6-c-table tr:where(.warning) {
    background-color: var(--pf-t--global--color--nonstatus--yellow--default);
    &.pf-m-clickable {
      background-color: var(--pf-t--global--color--nonstatus--yellow--default);
    }
    &.pf-m-selected {
      background-color: var(--pf-t--global--color--nonstatus--yellow--clicked);
    }
    &:not(.pf-m-expanded):hover {
      background-color: var(--pf-t--global--color--nonstatus--yellow--hover);
    }
  }

  .toggle-cell,
  .pf-v6-c-table .pf-v6-c-table__toggle {
    --pf-v6-c-table--cell--MaxWidth: 40px;
    --pf-v6-c-table--cell--MinWidth: 40px;
    --pf-v6-c-table--cell--first-last-child--PaddingInline: 0;
  } 

  .pf-v6-c-select {
    min-width: 180px;
  }

  .pf-v6-c-code-editor__main,
  .pf-v6-c-code-editor__main .monaco-editor,
  .pf-v6-c-code-editor__main .monaco-editor .margin {
    --vscode-editor-background: var(--pf-t--global--background--color--primary--default) !important;
    background-color: var(--pf-t--global--background--color--primary--default) !important;
  }

  .lined_section {
    border-bottom: 1px solid var(--pf-t--global--border--color--default) !important;
    padding-bottom: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .titlecase {
    text-transform: capitalize;
  }

  /* Darkens the outline blue label so it contrasts with the teal "skipped" label. */
  .pf-v6-c-label.pf-m-outline.pf-m-blue {
     --pf-v6-c-label--BorderColor: var(--pf-t--color--blue--50);
  }

  /**
   * PF icons sit on a text line with vertical-align: -0.125em, which makes the label icon wrapper taller than the icon
   * and pushes the icon above the centre of the text. Laying the icon out as a block keeps the wrapper exactly icon-sized.
   * This affects nearly every label with an icon, so it is fixed globally instead of per component.
   * Coupled to PF's label markup: on a PF upgrade, remove it and check whether label icons are still off centre.
   **/
  .pf-v6-c-label__icon {
    display: flex;
  }

  .pf-v6-c-label__icon svg {
    display: block;
  }

  ${MarkdownStyles}
`;
