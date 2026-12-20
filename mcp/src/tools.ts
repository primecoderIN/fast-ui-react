// What each MCP tool answers, as Markdown, from the catalog. Pure functions of the catalog, so they are tested
// without a server; server.ts registers them with the MCP SDK.
import type { Catalog, ExportDoc, ExportKind, GuideDoc, TokenDoc } from "./catalog.js";

/** What each optional peer dependency is for, and the entry that needs it: only an app that imports that entry installs it. */
const OPTIONAL_PEER_USE: Record<string, string> = {
  "react-hook-form": "the form fields",
  recharts: "the charts",
  "@tiptap/core": "the rich text editor",
  "@tiptap/pm": "the rich text editor",
  "@tiptap/react": "the rich text editor",
  "@tiptap/starter-kit": "the rich text editor",
};
const OPTIONAL_PEER_ENTRY: Record<string, string> = {
  "react-hook-form": "forms",
  recharts: "charts",
  "@tiptap/core": "editor",
  "@tiptap/pm": "editor",
  "@tiptap/react": "editor",
  "@tiptap/starter-kit": "editor",
};

/** The install lines for the optional peers, one for each use: the packages that serve it go on one line. */
const optionalInstallLines = (packageName: string, optional: readonly string[]): string[] => {
  const uses = [...new Set(optional.map((name) => OPTIONAL_PEER_USE[name] ?? "the entries that use it"))];
  return uses.map((use) => {
    const names = optional.filter((name) => (OPTIONAL_PEER_USE[name] ?? "the entries that use it") === use);
    const entry = OPTIONAL_PEER_ENTRY[names[0] ?? ""];
    return `npm install ${names.join(" ")}   # only for ${use}${entry ? ` (${packageName}/${entry})` : ""}`;
  });
};

export const EXPORT_KINDS = ["component", "hook", "function", "type", "constant", "namespace"] as const;

/** Friendlier names for guide topics; the slugs are the file names in docs/. */
const TOPIC_ALIASES: Record<string, string> = {
  setup: "getting-started",
  install: "getting-started",
  "next-js": "nextjs",
  next: "nextjs",
  theme: "theming",
  tokens: "theming",
  "white-label": "theming",
  branding: "theming",
  csp: "theming",
  nonce: "theming",
  "own-tailwind": "theming",
  tailwind: "theming",
  "prop-conventions": "conventions",
  styling: "customization",
  styles: "customization",
  customize: "customization",
  types: "typescript",
  ts: "typescript",
  "date-time-picker": "dates-files-data",
  dates: "dates-files-data",
  files: "dates-files-data",
  layout: "layout-and-navigation",
  rtl: "internationalization",
  i18n: "internationalization",
  translation: "internationalization",
  a11y: "accessibility",
  browsers: "browser-support",
  build: "architecture",
  publish: "releasing",
  troubleshooting: "faq",
  mcp: "ai-assistants",
  testing: "testing-apps",
  principles: "design-principles",
  hook: "hooks",
  "react-hooks": "hooks",
};

/** The first sentence of a description, for one-line listings ("e.g." and "i.e." do not end it). */
const firstSentence = (text: string): string => {
  const flat = text.replace(/\s+/g, " ").trim();
  const end = flat.search(/(?<!\be\.g|\bi\.e)\.(\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
};

/** Text safe inside a Markdown table cell. */
const cell = (text: string | undefined): string =>
  (text ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\s*\n\s*/g, " ")
    .trim();

const levenshtein = (a: string, b: string): number => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j] ?? 0;
      row[j] = Math.min((row[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length] ?? 0;
};

/** Names close to `wanted`, for a helpful "not found". */
const suggest = (wanted: string, names: readonly string[]): string[] => {
  const lower = wanted.toLowerCase();
  return names
    .map((name) => ({
      name,
      score:
        name.toLowerCase().includes(lower) || lower.includes(name.toLowerCase())
          ? 0
          : levenshtein(lower, name.toLowerCase()),
    }))
    .filter((entry) => entry.score <= Math.max(2, Math.floor(wanted.length / 3)))
    .toSorted((a, b) => a.score - b.score || a.name.localeCompare(b.name))
    .slice(0, 5)
    .map((entry) => entry.name);
};

export const createTools = (catalog: Catalog) => {
  const byName = new Map(catalog.exports.map((item) => [item.name, item]));
  const exportNames = catalog.exports.map((item) => item.name);

  const findExport = (name: string): ExportDoc | undefined =>
    byName.get(name) ?? catalog.exports.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());

  const findGuide = (topic: string): GuideDoc | undefined => {
    const key = topic.trim().toLowerCase();
    const resolved = TOPIC_ALIASES[key] ?? key;
    return catalog.guides.find((guide) => guide.topic === resolved);
  };

  const notFound = (what: string, name: string, names: readonly string[], listTool: string): string => {
    const close = suggest(name, names);
    return [
      `No ${what} named "${name}" in ${catalog.package}.`,
      close.length > 0 ? `Did you mean: ${close.map((n) => `\`${n}\``).join(", ")}?` : "",
      `Use \`${listTool}\` to see them all.`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const overview = (): string => {
    const peers = Object.entries(catalog.peerDependencies)
      .filter(([name]) => !catalog.optionalPeerDependencies.includes(name))
      .map(([name]) => name);
    const counts = EXPORT_KINDS.map((kind) => `${catalog.exports.filter((e) => e.kind === kind).length} ${kind}s`).join(
      ", ",
    );
    return [
      `# ${catalog.package} ${catalog.version}`,
      "",
      "A React 19 design system: accessible components on Base UI, styled with Tailwind CSS 4, themed by runtime CSS",
      "variables (light, dark, right to left, white-label tenants). Works in React apps and in Next.js (App Router and",
      "Pages Router; component modules are Client Components, the pure helpers run on the server).",
      "",
      "## Install",
      "```bash",
      `npm install ${catalog.package} ${peers.join(" ")}`,
      ...optionalInstallLines(catalog.package, catalog.optionalPeerDependencies),
      "```",
      "",
      "## Set up (once per app)",
      `1. Import the stylesheet at the app's entry: \`import "${catalog.package}/styles.css";\` It brings the tokens, every class the components use and the Inter font (self-hosted; no <link> to add).`,
      '2. Wrap the app in `<DesignSystemProvider themeMode="light" direction="ltr">` (theme, direction, tenant theme, toasts, CSP nonce).',
      "Details: `get_guide` with topic `getting-started`, `nextjs`, `theming`, `csp`, `forms` or `conventions`.",
      "",
      "## Entries",
      ...catalog.entries.map((entry) => `- \`${entry.importPath}\` (${entry.entry})`),
      "",
      `## What is in it\n${counts}, ${catalog.tokens.length} design tokens, ${catalog.guides.length} guides.`,
      "",
      "## How to use this server",
      "- `list_exports` (filter by kind) or `search_docs` to find what to use.",
      "- `get_export` before using a component: its props are exact; do not invent others.",
      "- `get_examples` for tested usage of a component.",
      "- `list_tokens` for colours, radii, shadows and type sizes and the Tailwind utility of each.",
      "- `list_guides` / `get_guide` for setup, Next.js, theming and white label, CSP, forms, conventions, testing.",
    ].join("\n");
  };

  const listExports = (filter: {
    kind?: ExportKind | undefined;
    entry?: "main" | "forms" | "charts" | "editor" | "editor-forms" | "hooks" | undefined;
  }): string => {
    const items = catalog.exports.filter(
      (item) => (!filter.kind || item.kind === filter.kind) && (!filter.entry || item.entry === filter.entry),
    );
    if (items.length === 0) return "Nothing matches that filter.";
    return [
      `${items.length} export${items.length === 1 ? "" : "s"}${filter.kind ? ` of kind ${filter.kind}` : ""}${filter.entry ? ` in the ${filter.entry} entry` : ""}:`,
      "",
      "| Name | Kind | Import from | What it is |",
      "| --- | --- | --- | --- |",
      ...items.map(
        (item) =>
          `| \`${item.name}\` | ${item.kind} | \`${item.entry === "main" ? catalog.package : `${catalog.package}/${item.entry}`}\` | ${cell(firstSentence(item.description)) || "—"} |`,
      ),
    ].join("\n");
  };

  const typeDeclarations = (names: readonly string[]): string[] =>
    names.flatMap((name) => {
      const type = byName.get(name);
      return type?.declaration ? ["```ts", type.declaration, "```"] : [];
    });

  const examplesFor = (name: string) => {
    const primary = catalog.examples.filter((example) => example.component === name);
    const others = catalog.examples.filter((example) => example.component !== name && example.uses.includes(name));
    return [...primary, ...others];
  };

  const getExport = (name: string): string => {
    const item = findExport(name);
    if (!item) return notFound("export", name, exportNames, "list_exports");
    const lines = [`# ${item.name} (${item.kind})`, "", "```ts", item.import, "```", ""];
    if (item.description) lines.push(item.description, "");
    if (item.client !== undefined) {
      lines.push(
        item.client
          ? 'Client Component ("use client"): render it anywhere; in Next.js, pass it only serializable props from a Server Component (no functions).'
          : "Not a Client Component: it can run on the server, e.g. in a Next.js Server Component.",
        "",
      );
    }
    if (item.clientParent && item.clientParent.length > 0) {
      const names = item.clientParent.map((propName) => `\`${propName}\``).join(", ");
      lines.push(
        `Render it from a Client Component: its required ${names} cannot be passed from a Server Component (functions and react-hook-form's \`control\` are not serializable).`,
        "",
      );
    }
    if (item.kind === "component" && item.props) {
      lines.push(
        "## Props",
        "",
        "| Prop | Type | Required | Default | Description |",
        "| --- | --- | --- | --- | --- |",
      );
      for (const prop of item.props) {
        lines.push(
          `| \`${prop.name}\` | \`${cell(prop.type)}\` | ${prop.required ? "yes" : "no"} | ${prop.default ? `\`${cell(prop.default)}\`` : ""} | ${cell(prop.description)} |`,
        );
      }
      lines.push("", "Only these props exist; anything else is a type error.");
      if (item.relatedTypes && item.relatedTypes.length > 0) {
        lines.push("", "## Types used by the props", "", ...typeDeclarations(item.relatedTypes));
      }
      const examples = examplesFor(item.name);
      if (examples.length > 0) {
        lines.push(
          "",
          `## Examples\n${examples.length} tested example file(s): ${examples
            .slice(0, 5)
            .map((e) => `\`${e.file}\``)
            .join(", ")}. Call \`get_examples\` with this name to read them.`,
        );
      }
    }
    if (item.signatures)
      lines.push("## Signature", "", "```ts", ...item.signatures.map((s) => `${item.name}${s}`), "```");
    if (item.declaration) lines.push("## Declaration", "", "```ts", item.declaration, "```");
    if (item.type) lines.push("## Type", "", "```ts", item.type, "```");
    if (item.members) lines.push("## Members", "", item.members.map((m) => `\`${m}\``).join(", "));
    lines.push("", `Source: \`${item.source}\``);
    return lines.join("\n");
  };

  const getExamples = (name: string, limit = 2): string => {
    const item = findExport(name);
    if (!item) return notFound("export", name, exportNames, "list_exports");
    const examples = examplesFor(item.name).slice(0, limit);
    if (examples.length === 0) return `No example file uses \`${item.name}\` yet. Its props: call \`get_export\`.`;
    return [
      `Tested examples of \`${item.name}\`: the library's Storybook stories, which run in a browser in light, dark and right-to-left with an accessibility check.`,
      "In app code, leave out the test plumbing: `fn()` from storybook/test is a stand-in for your handler, and `play` functions are the tests.",
      ...examples.flatMap((example) => [
        "",
        `## ${example.title} (\`${example.file}\`)`,
        "",
        "```tsx",
        example.source,
        "```",
      ]),
    ].join("\n");
  };

  const listTokens = (filter: { group?: string | undefined; query?: string | undefined }): string => {
    const group = filter.group?.toLowerCase();
    const query = filter.query?.toLowerCase();
    const tokens = catalog.tokens.filter(
      (token: TokenDoc) =>
        (!group || token.group.toLowerCase().includes(group)) &&
        (!query || token.name.includes(query) || (token.description ?? "").toLowerCase().includes(query)),
    );
    if (tokens.length === 0) {
      const groups = [...new Set(catalog.tokens.map((t) => t.group))];
      return `No token matches. Groups: ${groups.map((g) => `"${g}"`).join(", ")}.`;
    }
    return [
      `${tokens.length} token${tokens.length === 1 ? "" : "s"}. Each is the CSS variable \`--fast-<name>\`; set any of them per tenant with \`createTheme({ tokens, light, dark })\` (\`get_guide theming\`). In markup use the utility, never the raw value.`,
      "",
      "| Token | Light | Dark | Utility | Group | Note |",
      "| --- | --- | --- | --- | --- | --- |",
      ...tokens.map(
        (token) =>
          `| \`${token.name}\` | \`${cell(token.light)}\` | ${token.dark ? `\`${cell(token.dark)}\`` : "same"} | ${token.utilities.map((u) => `\`${u}\``).join(" ") || "—"} | ${cell(token.group)} | ${cell(token.description)}${token.rtl ? ` (right to left: \`${cell(token.rtl)}\`)` : ""} |`,
      ),
    ].join("\n");
  };

  const listGuides = (): string =>
    [
      "Guides (pass the topic, or an alias such as `setup`, `nextjs`, `theming`, `white-label`, `csp`, `forms`, `conventions`, `rtl`, `testing`, to `get_guide`):",
      "",
      ...catalog.guides.map((guide) => `- \`${guide.topic}\`: ${guide.title}`),
    ].join("\n");

  const getGuide = (topic: string): string => {
    const guide = findGuide(topic);
    if (!guide) {
      return notFound(
        "guide",
        topic,
        [...catalog.guides.map((g) => g.topic), ...Object.keys(TOPIC_ALIASES)],
        "list_guides",
      );
    }
    return `# ${guide.title}\n\n${guide.content}`;
  };

  const search = (query: string, limit = 12): string => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "Give a word or two to search for.";
    const score = (text: string, weight: number) =>
      words.reduce((sum, word) => sum + (text.toLowerCase().includes(word) ? weight : 0), 0);
    const hits: { score: number; line: string }[] = [];
    for (const item of catalog.exports) {
      const value =
        score(item.name, 6) +
        score(item.description, 2) +
        (item.props ?? []).reduce((sum, prop) => sum + score(`${prop.name} ${prop.description}`, 1), 0);
      if (value > 0)
        hits.push({
          score: value + (item.kind === "component" ? 1 : 0),
          line: `- ${item.kind} \`${item.name}\`: ${firstSentence(item.description) || "(no description)"} → \`get_export\``,
        });
    }
    for (const guide of catalog.guides) {
      const value = score(guide.title, 4) + score(guide.content, 1);
      if (value > 0) hits.push({ score: value, line: `- guide \`${guide.topic}\`: ${guide.title} → \`get_guide\`` });
    }
    for (const token of catalog.tokens) {
      const value = score(token.name, 3) + score(`${token.group} ${token.description ?? ""}`, 1);
      if (value > 0)
        hits.push({
          score: value,
          line: `- token \`${token.name}\` (${token.utilities.join(", ") || token.cssVariable}) → \`list_tokens\``,
        });
    }
    if (hits.length === 0) return `Nothing found for "${query}". Try \`list_exports\` or \`list_guides\`.`;
    return [
      `Results for "${query}":`,
      "",
      ...hits
        .toSorted((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((hit) => hit.line),
    ].join("\n");
  };

  return { overview, listExports, getExport, getExamples, listTokens, listGuides, getGuide, search };
};
