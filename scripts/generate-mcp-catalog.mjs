// Writes `mcp/catalog.json`: everything the MCP server (mcp/) tells a coding assistant about the library, read
// from the source so it cannot drift from the code:
//   - exports: every export of the package's five entries (src/index.ts, forms.ts, charts.ts, editor.ts, editor-forms.ts), with its kind, JSDoc,
//     and for a component its props (type, required, default, doc); for a type, its declaration; for a
//     function, its signature;
//   - tokens: every --fast-* token with its light, dark and right-to-left values and the Tailwind utility
//     that reads it (src/styles/tokens.css, src/styles/theme.css);
//   - guides: the guides in docs/ (DOC_TOPICS), the design principles and the testing guide (stories/*.mdx);
//   - examples: the Storybook stories, which are the tested usage of each component.
// `npm run mcp:build` runs it, then compiles the server.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.join(import.meta.dirname, "..");
const read = (relative) => readFileSync(path.join(ROOT, relative), "utf8").replace(/\r\n/g, "\n");
const pkg = JSON.parse(read("package.json"));
const PACKAGE = pkg.name;

const ENTRIES = [
  { entry: "main", file: "src/index.ts", importPath: PACKAGE },
  { entry: "forms", file: "src/forms.ts", importPath: `${PACKAGE}/forms` },
  { entry: "charts", file: "src/charts.ts", importPath: `${PACKAGE}/charts` },
  { entry: "editor", file: "src/editor.ts", importPath: `${PACKAGE}/editor` },
  { entry: "editor-forms", file: "src/editor-forms.ts", importPath: `${PACKAGE}/editor-forms` },
  { entry: "hooks", file: "src/hooks.ts", importPath: `${PACKAGE}/hooks` },
];

// ---------------------------------------------------------------- exports (TypeScript compiler)

const config = ts.readConfigFile(path.join(ROOT, "tsconfig.build.json"), (file) => ts.sys.readFile(file));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ROOT);
const program = ts.createProgram({
  rootNames: ENTRIES.map((e) => path.join(ROOT, e.file)),
  options: { ...parsed.options, noEmit: true, declaration: false, emitDeclarationOnly: false },
});
const checker = program.getTypeChecker();
const FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

const relativeToRoot = (fileName) => path.relative(ROOT, fileName).replace(/\\/g, "/");
const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
const isClientFile = (sourceFile) => /^\s*["']use client["']/.test(sourceFile.text);

/** Where in the library an export lives, from its source path. */
const categoryOf = (file) => {
  const match = file.match(/^src\/(components|patterns|provider|theme|utils|hooks|icons|types)\//);
  return match ? match[1] : "other";
};

/** The function a component or function is declared with, through `forwardRef(...)` and parentheses. */
const functionNodeOf = (declaration) => {
  let node = ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  while (node) {
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node)) return node;
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node))
      node = node.expression;
    else if (ts.isCallExpression(node) && node.arguments.length > 0) node = node.arguments[0];
    else return undefined;
  }
  return undefined;
};

/** The defaults a component gives its props, read from the destructuring of its first parameter. */
const defaultsOf = (declaration) => {
  const fn = functionNodeOf(declaration);
  const pattern = fn?.parameters[0]?.name;
  const defaults = {};
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return defaults;
  for (const element of pattern.elements) {
    if (!element.initializer) continue;
    const key = element.propertyName ?? element.name;
    const name = ts.isStringLiteral(key) ? key.text : key.getText();
    defaults[name] = element.initializer.getText();
  }
  return defaults;
};

const typeText = (type) => checker.typeToString(type, undefined, FORMAT);

/** A prop's type as written for a reader: without the `| undefined` an optional prop always carries. */
const propTypeText = (type, optional) => {
  const text = typeText(type);
  return optional ? text.replace(/ \| undefined$/, "").replace(/^undefined \| /, "") : text;
};

/**
 * What the library's conventional props mean, for a prop whose source has no doc comment of its own. They follow
 * the README's prop conventions, so they hold for every component that has them.
 */
const CONVENTIONAL_PROP_DOCS = {
  className: "Extra classes on the root element, merged last so they win over the defaults.",
  children: "The content.",
  open: "Whether it is open. Controlled: the caller keeps this state.",
  onOpenChange:
    "Called with the next open state (false on Escape, an outside click or a close button); set `open` from it.",
  value: "The current value. Controlled: the caller keeps this state.",
  onValueChange: "Called with the new value when the user picks one; set `value` from it.",
  checked: "Whether it is checked. Controlled: the caller keeps this state.",
  onCheckedChange: "Called with the new checked state; set `checked` from it.",
  disabled: "Not interactive, and shown as disabled.",
  "aria-label": "The accessible name, for assistive technology, where no visible label names it.",
  control: "The react-hook-form `control` from `useForm()`.",
  name: "The field's name in the react-hook-form values.",
  label: "The visible label.",
  labels: "Every text it shows or announces, in the user's language (the library has no built-in text).",
  title: "The title, shown and used as the accessible name.",
};

const propsOf = (type, declaration) => {
  const signature = type.getCallSignatures()[0];
  const parameter = signature?.getParameters()[0];
  if (!parameter) return [];
  const propsType = checker.getTypeOfSymbolAtLocation(parameter, declaration);
  const defaults = defaultsOf(declaration);
  const props = [];
  for (const prop of checker.getPropertiesOfType(propsType)) {
    if (prop.name === "key") continue;
    const propDeclaration = prop.declarations?.[0];
    const fromReact = propDeclaration && /node_modules/.test(propDeclaration.getSourceFile().fileName);
    if (fromReact && prop.name !== "ref") continue;
    const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0;
    const propType = checker.getTypeOfSymbolAtLocation(prop, propDeclaration ?? declaration);
    props.push({
      name: prop.name,
      type: propTypeText(propType, optional),
      required: !optional,
      ...(defaults[prop.name] === undefined ? {} : { default: defaults[prop.name] }),
      description:
        prop.name === "ref" && fromReact
          ? "Forwarded to the underlying element."
          : docOf(prop) || CONVENTIONAL_PROP_DOCS[prop.name] || "",
    });
  }
  // Required first, then in declaration order.
  return props.toSorted((a, b) => Number(b.required) - Number(a.required));
};

const exportsList = [];
for (const { entry, file, importPath } of ENTRIES) {
  const sourceFile = program.getSourceFile(path.join(ROOT, file));
  const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declaration = target.declarations?.[0];
    if (!declaration) continue;
    const declarationFile = declaration.getSourceFile();
    const sourcePath = relativeToRoot(declarationFile.fileName);
    const name = exported.name;
    const base = {
      name,
      entry,
      import: `import ${target.flags & ts.SymbolFlags.Value ? "" : "type "}{ ${name} } from "${importPath}";`,
      source: sourcePath,
      category: categoryOf(sourcePath),
      description: docOf(target),
    };

    if (target.flags & ts.SymbolFlags.Module) {
      const members = checker.getExportsOfModule(target).map((member) => member.name);
      exportsList.push({ ...base, kind: "namespace", members });
      continue;
    }
    if (!(target.flags & ts.SymbolFlags.Value)) {
      // An interface or type alias: its declaration, JSDoc included, is the clearest description of its shape.
      exportsList.push({ ...base, kind: "type", declaration: declaration.getFullText().trim() });
      continue;
    }

    const type = checker.getTypeOfSymbolAtLocation(target, declaration);
    const signatures = type.getCallSignatures();
    const client = isClientFile(declarationFile);
    if (/^use[A-Z]/.test(name) && signatures.length > 0) {
      exportsList.push({
        ...base,
        kind: "hook",
        client,
        signatures: signatures.map((s) => checker.signatureToString(s, undefined, FORMAT)),
      });
    } else if (/^[A-Z][a-z]/.test(name) && signatures.length > 0) {
      const props = propsOf(type, declaration);
      // Required props a Server Component cannot pass (a function, or react-hook-form's `control`): the component then
      // has to be rendered from a Client Component.
      const clientParent = props
        .filter((p) => p.required && (p.name === "control" || /=>/.test(p.type)))
        .map((p) => p.name);
      exportsList.push({
        ...base,
        kind: "component",
        client,
        ...(clientParent.length > 0 ? { clientParent } : {}),
        props,
      });
    } else if (signatures.length > 0) {
      exportsList.push({
        ...base,
        kind: "function",
        client,
        signatures: signatures.map((s) => checker.signatureToString(s, undefined, FORMAT)),
      });
    } else {
      const keys = checker.getPropertiesOfType(type).map((p) => p.name);
      const isTuple = checker.isTupleType(type) || checker.isArrayType(type);
      exportsList.push({
        ...base,
        kind: "constant",
        type: isTuple
          ? `readonly string[] (${String(checker.getTypeArguments(type).length || "")} values)`.replace(
              " ( values)",
              "",
            )
          : keys.length > 0 && keys.length <= 200
            ? `{ ${keys.join(", ")} }`
            : typeText(type),
      });
    }
  }
}
exportsList.sort((a, b) => a.name.localeCompare(b.name));

const compareCodeUnits = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Types a component's props mention, so get_export can show them alongside.
const exportedTypeNames = new Set(exportsList.filter((e) => e.kind === "type").map((e) => e.name));
for (const item of exportsList) {
  if (item.kind !== "component") continue;
  const mentioned = new Set();
  for (const prop of item.props) {
    for (const word of prop.type.match(/[A-Z][A-Za-z]+/g) ?? []) if (exportedTypeNames.has(word)) mentioned.add(word);
  }
  item.relatedTypes = [...mentioned].toSorted(compareCodeUnits);
}

// ---------------------------------------------------------------- tokens

const tokensCss = read("src/styles/tokens.css");
const themeCss = read("src/styles/theme.css");

const tokens = new Map();
let block = null;
let group = "";
let pendingNote = "";
for (const rawLine of tokensCss.split("\n")) {
  const line = rawLine.trim();
  if (/^:root\s*\{$/.test(line)) block = "light";
  else if (/^:root\[data-theme="dark"\]\s*\{$/.test(line)) block = "dark";
  else if (/^:root\[dir="rtl"\]\s*\{$/.test(line)) block = "rtl";
  else if (line === "}") block = null;
  const heading = line.match(/^\/\* -+ (.+?) -+ \*\/$/);
  if (heading) {
    group = heading[1];
    pendingNote = "";
    continue;
  }
  const note = line.match(/^\/\*\s*(.+?)\s*\*\/$/);
  if (note) {
    pendingNote = note[1];
    continue;
  }
  const declaration = line.match(/^--fast-([a-z0-9-]+):\s*(.+);$/);
  if (declaration && block) {
    const [, name, value] = declaration;
    const token = tokens.get(name) ?? { name, cssVariable: `--fast-${name}`, group: "", utilities: [] };
    if (block === "light") {
      token.light = value;
      token.group = group;
      if (pendingNote) token.description = pendingNote;
    } else {
      token[block] = value;
    }
    tokens.set(name, token);
  }
  if (!line.startsWith("/*")) pendingNote = "";
}

// The Tailwind utilities that read each token, from theme.css's `@theme inline` mappings.
const UTILITY = {
  color: (key) => [`bg-${key}`, `text-${key}`, `border-${key}`],
  radius: (key) => [`rounded-${key}`],
  shadow: (key) => [`shadow-${key}`],
  text: (key) => [`text-${key}`],
  font: (key) => [`font-${key}`],
};
for (const match of themeCss.matchAll(
  /--(color|radius|shadow|text|font)-([a-z0-9-]+?)(?:--[a-z-]+)?:\s*var\(--fast-([a-z0-9-]+)\);/g,
)) {
  const [, kind, key, tokenName] = match;
  const token = tokens.get(tokenName);
  if (!token) continue;
  for (const utility of UTILITY[kind](key)) if (!token.utilities.includes(utility)) token.utilities.push(utility);
}

// ---------------------------------------------------------------- guides

/** An MDX page as Markdown: without its imports and Storybook blocks. */
const mdxToMarkdown = (mdx) =>
  mdx
    .split("\n")
    .filter((line) => !/^import\s/.test(line) && !/^<Meta\b/.test(line.trim()))
    .join("\n")
    .trim();

/** The Markdown guides, in reading order: `docs/<topic>.md`, whose first line is the title. */
const DOC_TOPICS = [
  "getting-started",
  "nextjs",
  "theming",
  "conventions",
  "customization",
  "icons",
  "typescript",
  "forms",
  "dates-files-data",
  "charts",
  "advanced-components",
  "hooks",
  "layout-and-navigation",
  "internationalization",
  "accessibility",
  "browser-support",
  "architecture",
  "faq",
  "ai-assistants",
  "releasing",
];
const docGuides = DOC_TOPICS.map((topic) => {
  const markdown = read(`docs/${topic}.md`).replace(/\r\n/g, "\n");
  const heading = markdown.match(/^# (.+)\n/);
  if (!heading) throw new Error(`docs/${topic}.md must start with a "# Title" line`);
  // A link to another page of docs/ means nothing to an assistant: point it at the guide instead.
  const content = markdown
    .slice(heading[0].length)
    .trim()
    .replace(/\[([^\]]+)\]\(components\.md(?:#[a-z0-9-]+)?\)/g, "$1 (the `list_exports` and `get_export` tools)")
    .replace(/\[([^\]]+)\]\(([a-z-]+)\.md(?:#[a-z0-9-]+)?\)/g, "$1 (guide `$2`)")
    .replace(/\[([^\]]+)\]\(\.\.\/[^)]+\)/g, "$1");
  return { topic, title: heading[1].trim(), content };
});

const guides = [
  ...docGuides,
  {
    topic: "design-principles",
    title: "Design principles and conventions",
    // As in docs/design-principles.md: the page's "Using this documentation" section is about Storybook.
    content: mdxToMarkdown(read("stories/introduction.mdx")).replace(
      /## Using this documentation[\s\S]*?(?=\n## Built on)/,
      "",
    ),
  },
  {
    topic: "testing-apps",
    title: "Testing an app that uses the library",
    content: mdxToMarkdown(read("stories/testing.mdx")),
  },
];

// ---------------------------------------------------------------- examples (stories)

const storyFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(path.join(ROOT, dir))) {
    const relative = `${dir}/${name}`;
    if (statSync(path.join(ROOT, relative)).isDirectory()) walk(relative);
    else if (name.endsWith(".stories.tsx")) storyFiles.push(relative);
  }
};
walk("stories");

const exportNames = new Set(exportsList.map((e) => e.name));
const examples = storyFiles.toSorted(compareCodeUnits).map((file) => {
  const source = read(file)
    .replace(/from "@\/design-system\/forms"/g, `from "${PACKAGE}/forms"`)
    .replaceAll('from "@/design-system/charts"', `from "${PACKAGE}/charts"`)
    .replaceAll('from "@/design-system/editor-forms"', `from "${PACKAGE}/editor-forms"`)
    .replaceAll('from "@/design-system/editor"', `from "${PACKAGE}/editor"`)
    .replaceAll('from "@/design-system/hooks"', `from "${PACKAGE}/hooks"`)
    .replace(/from "@\/design-system"/g, `from "${PACKAGE}"`);
  const used = new Set();
  for (const match of source.matchAll(
    new RegExp(
      `import\\s+(?:type\\s+)?\\{([^}]*)\\}\\s+from\\s+"${PACKAGE.replace("/", "\\/")}(?:\\/(?:forms|charts|editor|editor-forms|hooks))?"`,
      "g",
    ),
  )) {
    for (const part of match[1].split(",")) {
      const name = part
        .replace(/^\s*type\s+/, "")
        .trim()
        .split(/\s+as\s+/)[0];
      if (exportNames.has(name)) used.add(name);
    }
  }
  return {
    file,
    title: source.match(/title:\s*"([^"]+)"/)?.[1] ?? file,
    component: source.match(/\bcomponent:\s*([A-Z][A-Za-z]+)/)?.[1] ?? null,
    uses: [...used].toSorted(compareCodeUnits),
    source,
  };
});

// ---------------------------------------------------------------- write

const catalog = {
  package: PACKAGE,
  version: pkg.version,
  peerDependencies: pkg.peerDependencies,
  optionalPeerDependencies: Object.keys(pkg.peerDependenciesMeta ?? {}).filter(
    (k) => pkg.peerDependenciesMeta[k].optional,
  ),
  entries: ENTRIES.map(({ entry, importPath }) => ({ entry, importPath })),
  exports: exportsList,
  tokens: [...tokens.values()],
  guides,
  examples,
};
const output = path.join(ROOT, "mcp", "catalog.json");
writeFileSync(output, `${JSON.stringify(catalog, null, 2)}\n`);
const count = (kind) => exportsList.filter((e) => e.kind === kind).length;
console.log(
  `mcp/catalog.json: ${exportsList.length} exports (${count("component")} components, ${count("function")} functions, ${count("hook")} hooks, ${count("type")} types, ${count("constant")} constants), ${tokens.size} tokens, ${guides.length} guides, ${examples.length} example files`,
);
