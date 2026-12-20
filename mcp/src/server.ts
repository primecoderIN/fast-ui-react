#!/usr/bin/env node
// The MCP server: it answers a coding assistant's questions about @primecoderin/fast-ui-react (what to import, every
// component's exact props, the tokens, setup and theming guides, tested examples) over stdio. Everything comes
// from catalog.json, generated from the library's source. stdout is the protocol channel, so nothing else may
// write to it; diagnostics go to stderr.
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { Catalog } from "./catalog.js";
import { createTools, EXPORT_KINDS } from "./tools.js";

const catalog = JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8")) as Catalog;
const tools = createTools(catalog);

const server = new McpServer(
  { name: "fast-ui", title: `${catalog.package} docs`, version: catalog.version },
  {
    instructions: [
      `Use this server whenever you write, review or explain code that uses ${catalog.package}.`,
      "Start with get_overview. Before using a component, call get_export: it lists every prop with its exact type",
      "and default, so never invent props or guess names. Copy patterns from get_examples (tested stories).",
      "For colours, radii, shadows and type sizes use the design-token utilities from list_tokens, never raw values.",
      "Setup, Next.js, theming and white label, CSP nonce, forms, conventions and testing: list_guides, get_guide.",
    ].join(" "),
  },
);

const text = (body: string) => ({ content: [{ type: "text" as const, text: body }] });
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

server.registerTool(
  "get_overview",
  {
    title: "Overview and setup",
    description: `What ${catalog.package} is, how to install and set it up, its entries, and how to use these tools. Call this first.`,
    annotations: READ_ONLY,
  },
  () => text(tools.overview()),
);

server.registerTool(
  "list_exports",
  {
    title: "List exports",
    description:
      "Every export of the package (components, hooks, functions, types, constants), with where to import it from and a one-line description.",
    inputSchema: {
      kind: z.enum(EXPORT_KINDS).optional().describe("Only this kind, e.g. component."),
      entry: z
        .enum(["main", "forms", "charts", "editor", "editor-forms", "hooks"])
        .optional()
        .describe(
          "main is the package; forms is its /forms entry (react-hook-form fields); charts is its /charts entry (needs recharts); editor is the rich text editor (needs TipTap); editor-forms is its react-hook-form field; hooks is its /hooks entry (zero-dependency React 19 hooks).",
        ),
    },
    annotations: READ_ONLY,
  },
  ({ kind, entry }) => text(tools.listExports({ kind, entry })),
);

server.registerTool(
  "get_export",
  {
    title: "Get an export's API",
    description:
      "Everything about one export: import line, description, and for a component every prop with its type, whether it is required, its default and its doc, plus the types its props use. Call before using a component.",
    inputSchema: {
      name: z.string().min(1).describe("The export's name, e.g. Button, createTheme, DesignSystemProvider."),
    },
    annotations: READ_ONLY,
  },
  ({ name }) => text(tools.getExport(name)),
);

server.registerTool(
  "get_examples",
  {
    title: "Get tested examples",
    description:
      "The library's tested usage of a component (its Storybook stories, full source), to copy patterns from.",
    inputSchema: {
      name: z.string().min(1).describe("The component's name, e.g. Dialog."),
      limit: z.number().int().min(1).max(5).optional().describe("How many example files (default 2)."),
    },
    annotations: READ_ONLY,
  },
  ({ name, limit }) => text(tools.getExamples(name, limit)),
);

server.registerTool(
  "list_tokens",
  {
    title: "List design tokens",
    description:
      "The design tokens (colours, font, radii, shadows, type scale) with their light, dark and right-to-left values and the Tailwind utility that reads each. Every token can be changed per tenant with createTheme.",
    inputSchema: {
      group: z.string().optional().describe("Only tokens whose group contains this, e.g. radius, tones, text."),
      query: z.string().optional().describe("Only tokens whose name or note contains this, e.g. primary."),
    },
    annotations: READ_ONLY,
  },
  ({ group, query }) => text(tools.listTokens({ group, query })),
);

server.registerTool(
  "list_guides",
  {
    title: "List guides",
    description:
      "The setup and usage guides: getting started, Next.js, theming and white label, CSP nonce, forms, prop conventions, the date picker, apps with their own Tailwind, testing, design principles.",
    annotations: READ_ONLY,
  },
  () => text(tools.listGuides()),
);

server.registerTool(
  "get_guide",
  {
    title: "Get a guide",
    description:
      "One guide in full. Topics come from list_guides; aliases such as setup, nextjs, theming, white-label, csp, forms, conventions, rtl and testing work too.",
    inputSchema: { topic: z.string().min(1).describe("The guide's topic, e.g. getting-started or theming.") },
    annotations: READ_ONLY,
  },
  ({ topic }) => text(tools.getGuide(topic)),
);

server.registerTool(
  "search_docs",
  {
    title: "Search the docs",
    description:
      'Search exports (names, descriptions, props), guides and tokens by keywords, e.g. "date picker", "dark theme", "toast".',
    inputSchema: {
      query: z.string().min(1).describe("One or more keywords."),
      limit: z.number().int().min(1).max(50).optional().describe("Most results to return (default 12)."),
    },
    annotations: READ_ONLY,
  },
  ({ query, limit }) => text(tools.search(query, limit)),
);

// The guides as resources too, for clients that browse resources.
for (const guide of catalog.guides) {
  server.registerResource(
    guide.topic,
    `fast-ui://guides/${guide.topic}`,
    { title: guide.title, description: `${catalog.package}: ${guide.title}`, mimeType: "text/markdown" },
    (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: tools.getGuide(guide.topic) }] }),
  );
}

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error("fast-ui MCP server failed to start:", error);
  process.exitCode = 1;
}
