import React, { useEffect, useMemo, useRef } from "react";
import hljs from "highlight.js";
import markdownit from "markdown-it";
import { full } from "markdown-it-emoji";
import { useTheme } from "@inmanta/web-console-ui/Components/DarkmodeOption";
import { renderMermaidBlocks } from "./mermaidHelpers";
import mermaidPlugin from "./mermaidPlugin";
import patternFlyTablePlugin from "./patternFlyTablePlugin";
import setStatePlugin, { SetStateButtonDefaults } from "./stateTransferPlugin";
import type { MarkdownIt } from "markdown-it";
import "./styles.css";

export type { SetStateButtonDefaults } from "./stateTransferPlugin";

export interface SetStateClickDetail {
  content: string;
  targetState: string;
}

interface Props {
  text: string;
  webTitle: string;

  /**
   * Optional callback that is invoked when a `setState` button
   * rendered by the StateTransfer plugin is clicked.
   */
  onSetStateClick?: (detail: SetStateClickDetail) => void;
  isVisible?: boolean;

  /** Annotation-derived setState button defaults, keyed by target state. */
  stateTransferDefaults?: Record<string, SetStateButtonDefaults>;

  /** Disables every rendered setState button, e.g. for a historical instance version. */
  disableStateTransfer?: boolean;
}

/**
 * Component that renders a container for displaying Markdown content.
 * It uses the markdown-it library to parse and render the Markdown content.
 * It also supports rendering Mermaid diagrams.
 *
 * @param props - The properties of the component.
 *  @prop text - The Markdown content to be rendered.
 *  @prop webTitle - The title of the tab. This is used to generate the unique Id's for the mermaid elements.
 *  @prop {boolean} isVisible - Optional prop which is needed to work with accordions/collapsibles to show mermaid renders correctly
 * @returns A React component that renders a container for displaying Markdown content.
 */
export const MarkdownContainer: React.FC<Props> = ({
  text,
  webTitle,
  onSetStateClick,
  isVisible = true,
  stateTransferDefaults,
  disableStateTransfer = false,
}) => {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastProcessedText = useRef<string>("");
  const lastProcessedMd = useRef<MarkdownIt | undefined>(undefined);

  const md = useMemo(() => {
    const markdownInstance = new markdownit({
      html: true,
      breaks: true,
      linkify: true,
      typographer: true,
      highlight: (str, lang) => {
        if (lang && hljs.getLanguage(lang)) {
          try {
            return hljs.highlight(str, { language: lang, ignoreIllegals: true }).value;
          } catch {
            // fall through to default escaping
          }
        }

        // An empty string makes markdown-it apply its default escaping.
        return "";
      },
    });

    markdownInstance.use(full);
    markdownInstance.use(patternFlyTablePlugin);
    markdownInstance.use((md) => mermaidPlugin(md, webTitle, { theme }));
    markdownInstance.use((md) => setStatePlugin(md, webTitle, { stateTransferDefaults }));

    return markdownInstance;
  }, [webTitle, theme, stateTransferDefaults]);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const container = containerRef.current;

    if (!container) {
      return;
    }

    const result = md.render(text);

    // Also re-renders on a new `md`, so new stateTransferDefaults apply when `text` is unchanged.
    if (text !== lastProcessedText.current || md !== lastProcessedMd.current) {
      lastProcessedText.current = text;
      lastProcessedMd.current = md;
      container.innerHTML = result;
    }

    // Runs outside the check above, so toggling disableStateTransfer alone still applies.
    container
      .querySelectorAll<HTMLButtonElement>(".pf-v6-c-button[data-setstate-content]")
      .forEach((button) => {
        button.disabled = disableStateTransfer || button.hasAttribute("data-setstate-error");
      });

    const handleImageClick = (event: Event) => {
      const target = event.target as HTMLElement;
      const diagram = target.closest(
        '.mermaid-diagram[data-zoomable="true"]'
      ) as HTMLElement | null;

      if (!diagram) {
        return;
      }

      event.stopPropagation();

      const isZoomed = diagram.classList.contains("zoomed");

      container.querySelectorAll<HTMLElement>(".mermaid-diagram.zoomed").forEach((el) => {
        if (el !== diagram) {
          el.classList.remove("zoomed");
          const svg = el.querySelector("svg");
          if (svg) {
            svg.removeAttribute("preserveAspectRatio");
          }
        }
      });

      if (isZoomed) {
        diagram.classList.remove("zoomed");
        document.body.style.overflow = "";
        const svg = diagram.querySelector("svg");
        if (svg) {
          svg.removeAttribute("preserveAspectRatio");
        }
      } else {
        diagram.classList.add("zoomed");
        document.body.style.overflow = "hidden";
        const svg = diagram.querySelector("svg");
        if (svg) {
          svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        }
      }
    };

    const handleDocumentClick = (event: Event) => {
      if (!container.contains(event.target as Node)) {
        container.querySelectorAll<HTMLElement>(".mermaid-diagram.zoomed").forEach((diagram) => {
          diagram.classList.remove("zoomed");
          const svg = diagram.querySelector("svg");
          if (svg) {
            svg.removeAttribute("preserveAspectRatio");
          }
        });
        document.body.style.overflow = "";
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        container.querySelectorAll<HTMLElement>(".mermaid-diagram.zoomed").forEach((diagram) => {
          diagram.classList.remove("zoomed");
          const svg = diagram.querySelector("svg");
          if (svg) {
            svg.removeAttribute("preserveAspectRatio");
          }
        });
        document.body.style.overflow = "";
      }
    };

    const handleStateTransferClick = (event: Event) => {
      const target = event.target as HTMLElement;
      const button = target.closest(".pf-v6-c-button[data-setstate-content]") as HTMLElement | null;

      if (!button) {
        return;
      }

      event.stopPropagation();

      if (button.hasAttribute("data-setstate-error") || (button as HTMLButtonElement).disabled) {
        return;
      }

      const content = button.getAttribute("data-setstate-content") || "";
      const targetState = button.getAttribute("data-setstate-target") || "";

      if (onSetStateClick) {
        onSetStateClick({ content, targetState });
      }
    };

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            const diagram = node.matches('.mermaid-diagram[data-zoomable="true"]')
              ? node
              : (node.querySelector(
                  '.mermaid-diagram[data-zoomable="true"]'
                ) as HTMLElement | null);

            if (diagram) {
              diagram.addEventListener("click", handleImageClick);
            }

            const button = node.matches(".pf-v6-c-button[data-setstate-content]")
              ? node
              : (node.querySelector(
                  ".pf-v6-c-button[data-setstate-content]"
                ) as HTMLElement | null);

            if (button) {
              button.addEventListener("click", handleStateTransferClick);
            }
          }
        });
      });
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
    });

    container
      .querySelectorAll<HTMLElement>('.mermaid-diagram[data-zoomable="true"]')
      .forEach((diagram) => {
        diagram.addEventListener("click", handleImageClick);
      });

    container
      .querySelectorAll<HTMLElement>(".pf-v6-c-button[data-setstate-content]")
      .forEach((button) => {
        button.addEventListener("click", handleStateTransferClick);
      });

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);

    // Defers the Mermaid render to the next task, so a re-run of this effect cancels it first.
    const renderTimeout = setTimeout(() => {
      renderMermaidBlocks(container, handleImageClick);
    }, 0);

    return () => {
      clearTimeout(renderTimeout);
      observer.disconnect();
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
      container
        .querySelectorAll<HTMLElement>('.mermaid-diagram[data-zoomable="true"]')
        .forEach((diagram) => {
          diagram.removeEventListener("click", handleImageClick);
        });
      container
        .querySelectorAll<HTMLElement>(".pf-v6-c-button[data-setstate-content]")
        .forEach((button) => {
          button.removeEventListener("click", handleStateTransferClick);
        });
      document.body.style.overflow = "";
    };
  }, [text, md, onSetStateClick, isVisible, disableStateTransfer]);

  return <div ref={containerRef} className="markdown-body" />;
};
