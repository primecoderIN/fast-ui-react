// Writes the documentation that is generated rather than written: docs/components.md (every component, its import
// and its props), docs/testing.md and docs/design-principles.md (from stories/testing.mdx and stories/introduction.mdx),
// llms.txt (an index for AI assistants) and llms-full.txt (everything in one file). The sources are mcp/catalog.json
// (see generate-mcp-catalog.mjs, which `npm run docs` runs first), the guides in docs/ and those two Storybook pages.
//
//   node scripts/generate-docs.mjs          write the five files
//   node scripts/generate-docs.mjs --check  fail, writing nothing, if a file differs from what would be written
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const CHECK = process.argv.includes("--check");
const read = (file) => readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

const catalog = JSON.parse(read("mcp/catalog.json"));
const PACKAGE = catalog.package;
// Files that do not ship in the package are linked on GitHub, so the links work from node_modules too.
const PKG = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
const REPOSITORY = PKG.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
const HOMEPAGE = PKG.homepage;
const onGitHub = (file) => `${REPOSITORY}/blob/master/${file}`;

/** The guides in docs/, in reading order, each with what `llms.txt` says about it. */
const GUIDES = [
  [
    "getting-started",
    "Install, import the stylesheet and font, wrap the app in the provider; which entries need which packages.",
  ],
  ["nextjs", "App Router and Pages Router, Server Components and the `use client` boundary."],
  [
    "theming",
    "Brand colours, fonts, dark mode, white-label tenants, a CSP nonce, and apps that run their own Tailwind 4.",
  ],
  ["conventions", "The prop names every component follows: value, checked, open, labels, no built-in text."],
  [
    "design-principles",
    "Tokens not colour values, CVA variants, state as data attributes, presentation only, responsive behaviour.",
  ],
  ["customization", "Styling a component: the theme, a token, a class, variants, state, composing."],
  ["icons", "lucide icons, the `icon` prop, `FAST_ICONS`, and flipping icons in right to left."],
  ["typescript", "Props types, generic form fields, token types and module settings."],
  ["forms", "Plain fields for any form library, and the react-hook-form fields in the `/forms` entry."],
  ["dates-files-data", "Calendar, date range, date and time picker, file upload, tree, carousel and data display."],
  ["charts", "The `/charts` entry: line, area, bar, donut, gauge and sparkline charts."],
  [
    "advanced-components",
    "Command palette, resizable panels, transfer list, cascader, mentions, tour, QR code and the rich text editor.",
  ],
  [
    "hooks",
    "The `/hooks` entry: zero-dependency, React 19 and SSR-safe hooks for theme context, disclosure, debounce, storage, media queries, hotkeys and DOM state.",
  ],
  ["layout-and-navigation", "Stack, grid, app shell, side navigation, menus, breadcrumbs, accordion, stepper."],
  ["internationalization", "Translating text, right to left, locales for numbers and dates, fonts."],
  ["testing", "Finding every component in Playwright tests by role and name, with examples."],
  ["accessibility", "What the components do, how it is tested, and what it does not promise."],
  ["browser-support", "Supported browsers and what is tested."],
  ["architecture", "The repository, the layers, the entries, what the build produces and the generated files."],
  ["faq", "Troubleshooting: no styles, Tailwind classes that do nothing, Next.js errors, missing optional packages."],
  ["ai-assistants", "The MCP server and these llms.txt files."],
  ["releasing", "Versioning rules and the publish steps (for maintainers)."],
];

/** A Storybook page as Markdown: without its imports and Storybook blocks. */
const storyPageMarkdown = (file) =>
  read(file)
    .split("\n")
    .filter((line) => !/^import\s/.test(line) && !/^<Meta\b/.test(line.trim()))
    .join("\n")
    .trim();

/** docs/testing.md and docs/design-principles.md are made from Storybook pages, so they cannot drift from them. */
const testingMarkdown = () => `${storyPageMarkdown("stories/testing.mdx")}\n`;
const principlesMarkdown = () => {
  const page = storyPageMarkdown("stories/introduction.mdx");
  // The page's "Using this documentation" section is about Storybook, not the package.
  const withoutStorybook = page.replace(/## Using this documentation[\s\S]*?(?=\n## Built on)/, "");
  return `${withoutStorybook.replace(/^# Design system\n/, "# Design principles\n")}\n`;
};
const GENERATED_GUIDES = { testing: testingMarkdown, "design-principles": principlesMarkdown };
const guideSource = (topic) => (GENERATED_GUIDES[topic] ? GENERATED_GUIDES[topic]() : read(`docs/${topic}.md`));

const title = (markdown) => markdown.match(/^# (.+)\n/)?.[1].trim() ?? "";
const guideTitle = new Map(GUIDES.map(([topic]) => [topic, title(guideSource(topic))]));

/** Collapses a doc comment to one line. */
const oneLine = (text) => (text ?? "").replace(/\s+/g, " ").trim();
/** The first sentence ("e.g." and "i.e." do not end it). */
const firstSentence = (text) => {
  const flat = oneLine(text);
  const end = flat.search(/(?<!\be\.g|\bi\.e)\.(\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
};
const cell = (text) => oneLine(text).replaceAll("|", "\\|");
const code = (text) => `\`${oneLine(text).replaceAll("`", "'").replaceAll("|", "\\|")}\``;

// ---------------------------------------------------------------- docs/components.md

const ENTRY_TITLES = {
  main: `Main entry: \`${PACKAGE}\``,
  forms: `Form fields bound to react-hook-form: \`${PACKAGE}/forms\``,
  charts: `Charts: \`${PACKAGE}/charts\``,
  editor: `Rich text editor: \`${PACKAGE}/editor\``,
  "editor-forms": `Rich text form field: \`${PACKAGE}/editor-forms\``,
  hooks: `React hooks: \`${PACKAGE}/hooks\``,
};
const CATEGORY_TITLES = { components: "Components", provider: "Provider", patterns: "Patterns" };

const components = catalog.exports.filter((e) => e.kind === "component");
const byName = (a, b) => a.name.localeCompare(b.name);

const propsTable = (props) => {
  const rows = props.filter((p) => p.name !== "ref");
  if (rows.length === 0) return "This component takes no props.\n";
  const lines = ["| Prop | Type | Default | Description |", "| --- | --- | --- | --- |"];
  for (const p of rows) {
    lines.push(
      `| \`${p.name}\`${p.required ? " *" : ""} | ${code(p.type)} | ${p.default ? code(p.default) : ""} | ${cell(p.description)} |`,
    );
  }
  return `${lines.join("\n")}\n`;
};

/** The stories that show a component: tested examples, each a file of runnable code. */
const examplesOf = (name) =>
  catalog.examples
    .filter((e) => e.component === name || (e.uses.includes(name) && e.component === null))
    .map((e) => e.file);

const componentSection = (c) => {
  const examples = examplesOf(c.name);
  return [
    `#### ${c.name}`,
    "",
    oneLine(c.description) || "_No description yet._",
    "",
    `\`\`\`ts\n${c.import}\n\`\`\``,
    "",
    propsTable(c.props ?? []),
    examples.length > 0 ? `Tested examples: ${examples.map((file) => `\`${file}\``).join(", ")}\n` : "",
  ].join("\n");
};

const componentsReference = (heading) => {
  const parts = [];
  for (const { entry } of catalog.entries) {
    const inEntry = components.filter((c) => c.entry === entry);
    if (inEntry.length === 0) continue;
    parts.push(`${heading} ${ENTRY_TITLES[entry]}`, "");
    for (const category of Object.keys(CATEGORY_TITLES)) {
      const group = inEntry.filter((c) => c.category === category).toSorted(byName);
      if (group.length === 0) continue;
      parts.push(`${heading}# ${CATEGORY_TITLES[category]}`, "");
      parts.push(...group.map(componentSection));
    }
  }
  return parts.join("\n");
};

const index = () => {
  const lines = [];
  for (const { entry } of catalog.entries) {
    const inEntry = components.filter((c) => c.entry === entry).toSorted(byName);
    if (inEntry.length === 0) continue;
    lines.push(
      `**${ENTRY_TITLES[entry]}**`,
      "",
      inEntry.map((c) => `[${c.name}](#${c.name.toLowerCase()})`).join(" · "),
      "",
    );
  }
  return lines.join("\n");
};

const others = (kinds) =>
  catalog.exports
    .filter((e) => kinds.includes(e.kind))
    .toSorted((a, b) => a.entry.localeCompare(b.entry) || a.name.localeCompare(b.name))
    .map((e) => `| \`${e.name}\` | ${e.kind} | \`${e.entry}\` | ${cell(firstSentence(e.description))} |`);

const otherTable = () =>
  [
    "| Export | Kind | Entry | What it is |",
    "| --- | --- | --- | --- |",
    ...others(["hook", "function", "constant"]),
  ].join("\n");

const refNote = `A star after a prop's name means it is required. Every component that renders an element also accepts \`ref\`, forwarded to it, and the props of the element it renders where its description says so. Text a user reads always arrives through props (see [Prop conventions](conventions.md)).`;

const componentsMd = `# Components

<!-- Generated by scripts/generate-docs.mjs (npm run docs) from the source's doc comments. Do not edit by hand. -->

Every component of ${PACKAGE} ${catalog.version}: ${components.length} of them, with the import and the props. ${refNote}

${index()}
${componentsReference("##")}
## Hooks, functions and constants

${otherTable()}

For the types, and for tested examples of each component, use the [MCP server](ai-assistants.md) or the stories in \`stories/\`.
`;

// ---------------------------------------------------------------- llms.txt

const RULES = `- Import from \`${PACKAGE}\`. Form fields bound to react-hook-form come from \`${PACKAGE}/forms\`, charts from \`${PACKAGE}/charts\`, the rich text editor from \`${PACKAGE}/editor\` and \`${PACKAGE}/editor-forms\`, and utility hooks from \`${PACKAGE}/hooks\`. Plain form fields (\`TextField\`, \`SelectField\` ...) are in the main entry and need no form library.
- Import \`${PACKAGE}/styles.css\` once at the app's entry and wrap the app in \`DesignSystemProvider\`. The app needs no Tailwind and no font of its own.
- Components hold no text of their own: every string a user reads (labels, hints, error messages, button names) is a prop, so pass the app's translated text. Give an icon-only control an \`aria-label\`.
- Props follow \`value\` / \`onValueChange\`, \`checked\` / \`onCheckedChange\`, \`open\` / \`onOpenChange\`. Use \`aria-label\`, never \`ariaLabel\`.
- Style with tokens, not colour values: \`bg-primary\`, \`text-fg-secondary\`, \`border-line\`. Tailwind's own palette (\`bg-red-500\`) and type scale are switched off.
- Components are Client Components (they start with "use client"), so Server Components can import them. The pure helpers (\`createTheme\`, \`cn\`) are safe in Server Components.
- Do not invent props or exports: check \`components.md\` (or the MCP server's \`get_export\`) for the real ones.`;

const llmsTxt = `# ${PACKAGE}

> A React 19 design system on Base UI and Tailwind CSS 4: tokens (colour, type, radius, shadows, dark theme, right to left, tenant branding), ${components.length} components and patterns, and form fields for react-hook-form. ESM only, version ${catalog.version}.

Things to know before writing code with it:

${RULES}

These files are plain Markdown and ship in the npm package (\`node_modules/${PACKAGE}/llms.txt\`, with the guides under \`docs/\`). \`llms-full.txt\` is the same content in one file.

## Guides

${GUIDES.map(([topic, description]) => `- [${guideTitle.get(topic)}](docs/${topic}.md): ${description}`).join("\n")}

## Reference

- [Website](${HOMEPAGE}): package overview, features and interactive live playground.
- [Interactive Storybook](${HOMEPAGE}storybook/): every component running live with props, dark mode and right to left.
- [Components](docs/components.md): every component with its import and a table of its props.
- [Everything in one file](llms-full.txt): the guides and the component reference, for loading as a whole.

## Optional

- [MCP server](${onGitHub("mcp/README.md")}): lets an assistant look up components, props, tokens and tested examples on demand.
- [Changelog](CHANGELOG.md): what changed in each version.
- [Roadmap](${onGitHub("ROADMAP.md")}): what is planned next.
- [Contributing](${onGitHub("CONTRIBUTING.md")}): developing the package itself.
`;

// ---------------------------------------------------------------- llms-full.txt

/** A guide as one section of a single file: links to other pages become names, since there are no other pages. */
const inline = (markdown) =>
  markdown
    .replace(/\[([^\]]+)\]\(components\.md(?:#[a-z0-9-]+)?\)/g, "$1 (the Components reference below)")
    .replace(/\[([^\]]+)\]\(([a-z-]+)\.md(?:#[a-z0-9-]+)?\)/g, (match, text, topic) =>
      guideTitle.has(topic) ? `${text} (the "${guideTitle.get(topic)}" section)` : text,
    )
    .replace(/\[([^\]]+)\]\(\.\.\/[^)]+\)/g, "$1");

const tokenLines = catalog.tokens.map(
  (t) =>
    `- \`${t.cssVariable}\` (${t.group})${t.utilities.length > 0 ? `: ${t.utilities.join(", ")}` : ""}${t.light ? `. Light ${t.light}${t.dark ? `, dark ${t.dark}` : ""}` : ""}`,
);

const llmsFull = `# ${PACKAGE} ${catalog.version}: full documentation

> A React 19 design system on Base UI and Tailwind CSS 4. This file holds the guides and the component reference in one document.

${RULES}

${GUIDES.map(([topic]) => inline(guideSource(topic).trim())).join("\n\n---\n\n")}

---

# Design tokens

The CSS variables a theme sets (\`createTheme\`) and the Tailwind utilities that read them.

${tokenLines.join("\n")}

---

# Components reference

${refNote.replace("(see [Prop conventions](conventions.md))", '(see the "Prop conventions" section)')}

${componentsReference("##")}
## Hooks, functions and constants

${otherTable()}
`;

// ---------------------------------------------------------------- write or check

const FILES = [
  ["docs/components.md", componentsMd],
  [
    "docs/testing.md",
    `<!-- Generated by scripts/generate-docs.mjs (npm run docs) from stories/testing.mdx. Do not edit by hand. -->\n\n${testingMarkdown()}`,
  ],
  [
    "docs/design-principles.md",
    `<!-- Generated by scripts/generate-docs.mjs (npm run docs) from stories/introduction.mdx. Do not edit by hand. -->\n\n${principlesMarkdown()}`,
  ],
  ["llms.txt", llmsTxt],
  ["llms-full.txt", llmsFull],
];

let stale = 0;
for (const [file, content] of FILES) {
  const text = `${content.trim()}\n`;
  const target = path.join(ROOT, file);
  if (CHECK) {
    if (!existsSync(target) || readFileSync(target, "utf8").replace(/\r\n/g, "\n") !== text) {
      console.error(`${file} is out of date: run \`npm run docs\``);
      stale++;
    }
  } else {
    writeFileSync(target, text);
    console.log(`${file}: ${Math.round(text.length / 1024)} KB`);
  }
}
if (stale > 0) process.exit(1);
