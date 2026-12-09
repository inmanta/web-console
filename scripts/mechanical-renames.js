#!/usr/bin/env node
/**
 * The mechanical renames of #8060, one category per run, so each lands in its own commit and can
 * be regenerated on a newer master:
 *
 *   node scripts/mechanical-renames.js spec     *.spec.* test files become *.test.*
 *   node scripts/mechanical-renames.js tsx      .tsx files without JSX become .ts
 *   node scripts/mechanical-renames.js bom      strip the UTF-8 byte-order mark
 *   node scripts/mechanical-renames.js casing   file casing rule (docs/design/folder-structure.md)
 *
 * Add `--dry-run` to only print what would change. A run renames the files with `git mv` (in two
 * steps when only the casing changes, for case-insensitive file systems), rewrites the import
 * specifiers that point at them (imports, `vi.mock`, `declare module`, dynamic imports, Vite
 * queries like `?raw`), the deep package imports (`@inmanta/web-console-core/...`) in comments and
 * docs, and the paths in other text files (e.g. index.html), and runs `eslint --fix` on the changed
 * files, because the import order is case-sensitive.
 */
import { execFileSync } from "child_process";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { posix } from "path";
import ts from "typescript";

const [category, ...flags] = process.argv.slice(2);
const dryRun = flags.includes("--dry-run");

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const tracked = git("ls-files", "-z")
  .split("\0")
  .filter((file) => file && existsSync(file) && !file.startsWith(".yarn/"));
const trackedSet = new Set(tracked);

const codeExtension = /\.(c|m)?[jt]sx?$/;
const textExtension = /\.(c|m)?[jt]sx?$|\.(json|md|html|yml|yaml|css|scss|txt|sh)$|^[^.]*$/;
const sourceDir = /^(packages\/features\/[^/]+|packages\/[^/]+|apps\/[^/]+)\/src\//;
const testFile = /\.(test|spec)\.(c|m)?[jt]sx?$/;
const isSource = (file) =>
  sourceDir.test(file) && codeExtension.test(file) && !file.endsWith(".d.ts");
const stem = (file) => posix.basename(file).replace(codeExtension, "");

const parse = (file, text = readFileSync(file, "utf8")) =>
  ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") || file.endsWith(".js") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );

const walk = (node, visit) => {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
};

const containsJsx = (node) => {
  let found = false;
  walk(node, (child) => {
    found ||=
      ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child) || ts.isJsxFragment(child);
  });

  return found;
};

const write = (file, text) => {
  if (!dryRun) {
    writeFileSync(file, text);
  }
};

/**
 * Workspace packages: name → folder, to resolve deep imports (`<name>/<path>` is `<dir>/src/<path>`).
 */
const packages = tracked
  .filter((file) =>
    /^(packages\/features\/[^/]+|packages\/[^/]+|apps\/[^/]+)\/package\.json$/.test(file)
  )
  .map((file) => ({ name: JSON.parse(readFileSync(file, "utf8")).name, dir: posix.dirname(file) }));

const resolveSpecifier = (fromFile, specifier) => {
  let base;
  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    base = posix.normalize(posix.join(posix.dirname(fromFile), specifier));
  } else {
    const pkg = packages.find(({ name }) => specifier.startsWith(`${name}/`));
    if (!pkg) {
      return undefined;
    }
    base = `${pkg.dir}/src/${specifier.slice(pkg.name.length + 1)}`;
  }

  return ["", ".ts", ".tsx", ".js", ".jsx", ".cjs", ".mjs"]
    .map((extension) => base + extension)
    .find((file) => trackedSet.has(file));
};

/**
 * The specifier that points at the renamed file, or undefined when it doesn't point at one. Only
 * the last segment changes (a rename stays in its folder); a Vite query (`?raw`) is kept.
 */
const renamedSpecifier = (fromFile, specifier, renames) => {
  const [path, query] = specifier.split(/(?=\?)/);
  const resolved = resolveSpecifier(fromFile, path);
  if (!resolved || !renames.has(resolved)) {
    return undefined;
  }
  const target = renames.get(resolved);
  const segments = path.split("/");
  const last = segments.pop();
  const replacement =
    last === posix.basename(resolved)
      ? posix.basename(target)
      : last === stem(resolved)
        ? stem(target)
        : undefined;
  if (replacement === undefined || replacement === last) {
    return undefined;
  }

  return [...segments, replacement].join("/") + (query ?? "");
};

/**
 * Rewrites the string literals in code that import a renamed file. Returns the changed files.
 */
const rewriteImportSpecifiers = (renames) =>
  tracked
    .filter((file) => codeExtension.test(file))
    .filter((file) => {
      const text = readFileSync(file, "utf8");
      const edits = [];
      walk(parse(file, text), (node) => {
        if (!ts.isStringLiteral(node) && !ts.isNoSubstitutionTemplateLiteral(node)) {
          return;
        }
        const replacement = renamedSpecifier(file, node.text, renames);
        if (replacement !== undefined) {
          edits.push({ start: node.getStart() + 1, end: node.end - 1, text: replacement });
        }
      });
      if (edits.length === 0) {
        return false;
      }
      write(
        file,
        edits
          .sort((a, b) => b.start - a.start)
          .reduce(
            (result, edit) => result.slice(0, edit.start) + edit.text + result.slice(edit.end),
            text
          )
      );

      return true;
    });

/**
 * Rewrites the other mentions of a renamed file in any text file: deep package imports (in
 * comments and docs), repository-relative paths, and, outside code, paths relative to the file
 * (e.g. `/src/index.tsx` in an app's index.html). Returns the changed files.
 */
const rewriteTextPaths = (renames) =>
  tracked
    .filter((file) => textExtension.test(posix.basename(file)))
    .filter((file) => {
      const text = readFileSync(file, "utf8");
      let updated = text.replace(
        /@inmanta\/web-console-[\w-]+\/[\w./-]+/g,
        (specifier) => renamedSpecifier(file, specifier, renames) ?? specifier
      );
      const dir = posix.dirname(file);
      for (const [from, to] of renames) {
        const paths = [[from, to]];
        if (!codeExtension.test(file) && from.startsWith(`${dir}/`)) {
          paths.push([posix.relative(dir, from), posix.relative(dir, to)]);
        }
        for (const [oldPath, newPath] of paths) {
          updated = updated.replace(
            new RegExp(
              `(^|[\\s"'\`(/])${oldPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w.-])`,
              "gm"
            ),
            `$1${newPath}`
          );
        }
      }
      if (updated === text) {
        return false;
      }
      write(file, updated);

      return true;
    });

const moveFiles = (renames) => {
  for (const [from, to] of renames) {
    console.log(`${from} -> ${posix.basename(to)}`);
    if (dryRun) {
      continue;
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      git("mv", from, `${to}.renaming`);
      git("mv", `${to}.renaming`, to);
    } else {
      git("mv", from, to);
    }
  }
};

/**
 * The import order is case-sensitive, so a renamed specifier can move. In chunks, to stay within
 * the length of a Windows command line.
 */
const fixImportOrder = (files) => {
  const lintable = files.filter(
    (file) => codeExtension.test(file) && /^(packages|apps|src)\//.test(file)
  );
  for (let start = 0; !dryRun && start < lintable.length; start += 50) {
    execFileSync("yarn", ["eslint", "--fix", "--quiet", ...lintable.slice(start, start + 50)], {
      stdio: "inherit",
      shell: true,
    });
  }
};

/**
 * Renames the files (old path → new path, in the same folder) and updates what refers to them.
 */
const applyRenames = (renames) => {
  const existing = new Set(tracked.map((file) => file.toLowerCase()));
  for (const [from, to] of renames) {
    if (from.toLowerCase() !== to.toLowerCase() && existing.has(to.toLowerCase())) {
      throw new Error(`${to} already exists (renaming ${from})`);
    }
  }
  const changed = new Set([...rewriteImportSpecifiers(renames), ...rewriteTextPaths(renames)]);
  moveFiles(renames);
  const files = [...changed].map((file) => renames.get(file) ?? file);
  console.log(`${renames.size} files renamed, ${files.length} files changed`);
  fixImportOrder([...new Set([...files, ...renames.values()])]);
};

/**
 * spec: *.spec.* → *.test.*
 */
const specRenames = () =>
  new Map(
    tracked
      .filter((file) => isSource(file) && /\.spec\.(c|m)?[jt]sx?$/.test(file))
      .map((file) => [file, file.replace(/\.spec\.((c|m)?[jt]sx?)$/, ".test.$1")])
  );

/**
 * tsx: a .tsx file without JSX → .ts
 */
const tsxRenames = () =>
  new Map(
    tracked
      .filter((file) => isSource(file) && file.endsWith(".tsx") && !containsJsx(parse(file)))
      .map((file) => [file, file.replace(/\.tsx$/, ".ts")])
  );

/**
 * bom: strips the UTF-8 byte-order mark of every text file that has one.
 */
const stripByteOrderMarks = () => {
  const withBom = tracked.filter(
    (file) =>
      textExtension.test(posix.basename(file)) &&
      readFileSync(file)
        .subarray(0, 3)
        .equals(Buffer.from([0xef, 0xbb, 0xbf]))
  );
  for (const file of withBom) {
    console.log(file);
    write(file, readFileSync(file).subarray(3));
  }
  console.log(`${withBom.length} files`);
};

// File names the folder-structure doc prescribes, kept as they are.
const fixedNames = new Set([
  "index",
  "Route",
  "Page",
  "messages",
  "linkedRoutes",
  "testTypes",
  "mockData",
  "mockServer",
  "testSetup",
]);
const isConstant = (name) => /^[A-Z][A-Z0-9_]+$/.test(name);
const isPascal = (name) => /^[A-Z]/.test(name) && !isConstant(name);

/**
 * The exports of a file declared in it: their name, whether they are a type (interface, type,
 * enum, namespace) and whether they are the default export.
 */
const exportsOf = (file) => {
  const source = parse(file);
  const modifiers = (node) => (ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []) : []);
  const hasModifier = (node, kind) => modifiers(node).some((modifier) => modifier.kind === kind);
  const isType = (node) =>
    ts.isInterfaceDeclaration(node) ||
    ts.isTypeAliasDeclaration(node) ||
    ts.isEnumDeclaration(node) ||
    ts.isModuleDeclaration(node);
  const declarations = new Map();
  const result = [];

  for (const statement of source.statements) {
    if (ts.isModuleDeclaration(statement) && ts.isStringLiteral(statement.name)) {
      continue;
    }
    const isExported = hasModifier(statement, ts.SyntaxKind.ExportKeyword);
    const isDefault = hasModifier(statement, ts.SyntaxKind.DefaultKeyword);
    if (ts.isVariableStatement(statement)) {
      for (const { name } of statement.declarationList.declarations) {
        if (ts.isIdentifier(name)) {
          declarations.set(name.text, false);
          if (isExported) {
            result.push({ name: name.text, type: false, isDefault: false });
          }
        }
      }
    } else if (
      isType(statement) ||
      ts.isClassDeclaration(statement) ||
      ts.isFunctionDeclaration(statement)
    ) {
      const name = statement.name?.text ?? "default";
      declarations.set(name, isType(statement));
      if (isExported) {
        result.push({ name, type: isType(statement), isDefault });
      }
    }
  }
  for (const statement of source.statements) {
    if (ts.isExportAssignment(statement) && ts.isIdentifier(statement.expression)) {
      const name = statement.expression.text;
      result.push({ name, type: declarations.get(name) ?? false, isDefault: true });
    } else if (
      ts.isExportDeclaration(statement) &&
      !statement.moduleSpecifier &&
      statement.exportClause &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const element of statement.exportClause.elements) {
        const local = (element.propertyName ?? element.name).text;
        const isDefault = element.name.text === "default";
        result.push({
          name: isDefault ? local : element.name.text,
          type: statement.isTypeOnly || element.isTypeOnly || (declarations.get(local) ?? false),
          isDefault,
        });
      }
    }
  }

  return result;
};

/**
 * The main export of a file: the one named after it (a value before a type of the same name),
 * else its default export, else its only value export (next to its types). A file that only
 * exports types has a main export only when one is named after it.
 */
const mainExport = (file) => {
  const exports = exportsOf(file);
  const named = exports.filter(({ name }) => name.toLowerCase() === stem(file).toLowerCase());
  const values = exports.filter(({ type }) => !type);

  return (
    named.find(({ type }) => !type) ??
    named[0] ??
    exports.find(({ isDefault }) => isDefault) ??
    (values.length === 1 ? values[0] : undefined)
  );
};

/**
 * casing: a file has the casing of its main export. PascalCase for a component, class,
 * type/interface, namespace-style module, React context or factory with a PascalCase name;
 * camelCase for a function or value, and for a file without a main export. Its tests follow it.
 */
const casingRenames = () => {
  const renames = new Map();
  for (const file of tracked.filter((file) => isSource(file) && !testFile.test(file))) {
    const name = posix.basename(file);
    const current = stem(file);
    if (fixedNames.has(current) || !/^[A-Za-z]/.test(current)) {
      continue;
    }
    const main = mainExport(file);
    const expected =
      main && isPascal(main.name)
        ? current[0].toUpperCase() + current.slice(1)
        : current[0].toLowerCase() + current.slice(1);
    if (expected !== current) {
      renames.set(file, posix.join(posix.dirname(file), expected + name.slice(current.length)));
    }
  }
  for (const file of tracked.filter((file) => isSource(file) && testFile.test(file))) {
    const name = posix.basename(file);
    const subjectStem = name.replace(testFile, "");
    const subject = [...renames.keys()].find(
      (source) => posix.dirname(source) === posix.dirname(file) && stem(source) === subjectStem
    );
    if (subject) {
      renames.set(
        file,
        posix.join(posix.dirname(file), stem(renames.get(subject)) + name.slice(subjectStem.length))
      );
    }
  }

  return renames;
};

switch (category) {
  case "spec":
    applyRenames(specRenames());
    break;
  case "tsx":
    applyRenames(tsxRenames());
    break;
  case "bom":
    stripByteOrderMarks();
    break;
  case "casing":
    applyRenames(casingRenames());
    break;
  default:
    console.error("Usage: node scripts/mechanical-renames.js <spec|tsx|bom|casing> [--dry-run]");
    process.exit(1);
}
