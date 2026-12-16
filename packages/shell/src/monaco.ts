/**
 * Sets up Monaco for the editors of every feature: its workers, the languages they highlight, and
 * the locally-bundled copy for the loader. Every app imports it once at startup
 * (`import "@inmanta/web-console-shell/monaco"`); Vite bundles the workers with the app's build.
 */
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { createMonacoWorker } from "./monaco-workers";

// Monaco worker configuration. Uses getWorker (returns a Worker instance) rather than
// getWorkerUrl so that Vite's worker bundling sets the correct module type automatically.
self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    return createMonacoWorker(label);
  },
};

monaco.languages.register({ id: "json" });
monaco.languages.setMonarchTokensProvider("json", {
  tokenizer: {
    root: [
      [/[{}]/, "delimiter.bracket"],
      [/[[\]]/, "delimiter.array"],
      [/:/, "delimiter"],
      [/,/, "delimiter"],
      [/"[^"]*"/, "string"],
      [/true|false|null/, "keyword"],
      [/\d+/, "number"],
    ],
  },
});

monaco.languages.register({ id: "xml" });
monaco.languages.setMonarchTokensProvider("xml", {
  tokenizer: {
    root: [
      [/</, "delimiter"],
      [/>/, "delimiter"],
      [/[^<>]+/, "string"],
    ],
  },
});

monaco.languages.register({ id: "python" });
monaco.languages.setMonarchTokensProvider("python", {
  tokenizer: {
    root: [
      [/#.*$/, "comment"],
      [/def|class|if|else|elif|for|while|try|except|finally|with|as|import|from/, "keyword"],
      [/True|False|None/, "keyword"],
      [/"[^"]*"/, "string"],
      [/'[^']*'/, "string"],
      [/\d+/, "number"],
    ],
  },
});

monaco.languages.register({ id: "plaintext" });

// Passes the bundled monaco so the loader never fetches it from the jsdelivr CDN. The empty
// paths.vs keeps the loader's fallback script URL relative instead of pointing at the CDN.
loader.config({ monaco, paths: { vs: "" } });
loader.init();
