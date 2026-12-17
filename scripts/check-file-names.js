#!/usr/bin/env node
/**
 * Checks the file name rules of docs/design/folder-structure.md that a tool can decide:
 * - a test is `*.test.*`: Vitest only runs those, so a `*.spec.*` file would be skipped silently;
 * - a `.tsx` file has JSX, any other file is `.ts`;
 * - no file starts with a UTF-8 byte-order mark.
 */
import { execFileSync } from "child_process";
import { existsSync, readFileSync } from "fs";
import ts from "typescript";

const tracked = execFileSync("git", ["ls-files", "-z", "src", "packages", "apps"], {
  encoding: "utf8",
  maxBuffer: 1 << 28,
})
  .split("\0")
  .filter((file) => file && existsSync(file));

const containsJsx = (node) =>
  ts.isJsxElement(node) ||
  ts.isJsxSelfClosingElement(node) ||
  ts.isJsxFragment(node) ||
  (ts.forEachChild(node, containsJsx) ?? false);

const hasByteOrderMark = (file) =>
  readFileSync(file)
    .subarray(0, 3)
    .equals(Buffer.from([0xef, 0xbb, 0xbf]));

const problems = tracked.flatMap((file) => {
  const found = [];
  if (/\.spec\.(c|m)?[jt]sx?$/.test(file)) {
    found.push(`${file}: a test is named *.test.*, Vitest doesn't run *.spec.*`);
  }
  if (
    file.endsWith(".tsx") &&
    !containsJsx(
      ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true)
    )
  ) {
    found.push(`${file}: has no JSX, rename it to .ts`);
  }
  if (/\.(c|m)?[jt]sx?$|\.(json|md|html|css)$/.test(file) && hasByteOrderMark(file)) {
    found.push(`${file}: starts with a byte-order mark`);
  }

  return found;
});

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(
    `\n${problems.length} file name problems (docs/design/folder-structure.md, File names).`
  );
  process.exit(1);
}
console.log(`File names follow the rules (${tracked.length} files).`);
