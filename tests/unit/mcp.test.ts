// The MCP server's answers, from the generated catalog (`npm run mcp:build` writes it; `npm test` runs that
// first): that it covers every export of both entries, and that each tool says what a coding assistant needs.
import { describe, expect, it } from "vitest";
import catalogText from "../../mcp/catalog.json?raw";
import chartsSource from "../../src/charts.ts?raw";
import editorFormsSource from "../../src/editor-forms.ts?raw";
import editorSource from "../../src/editor.ts?raw";
import formsSource from "../../src/forms.ts?raw";
import hooksSource from "../../src/hooks.ts?raw";
import indexSource from "../../src/index.ts?raw";
import type { Catalog } from "../../mcp/src/catalog";
import { createTools } from "../../mcp/src/tools";

const catalog = JSON.parse(catalogText) as Catalog;
const tools = createTools(catalog);

/** The names an entry file exports: `export { A, type B } from`, `export * as c from`. */
const exportedNames = (source: string): string[] => {
  const names: string[] = [];
  for (const match of source.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}\s+from/g)) {
    for (const part of (match[1] ?? "").split(",")) {
      const name = part
        .replace(/^\s*type\s+/, "")
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (name) names.push(name);
    }
  }
  for (const match of source.matchAll(/export\s+\*\s+as\s+(\w+)\s+from/g)) if (match[1]) names.push(match[1]);
  return names;
};

const findExport = (name: string) => catalog.exports.find((item) => item.name === name);

describe("the catalog", () => {
  it("covers every export of all entries, and nothing else", () => {
    const expected = [
      ...exportedNames(indexSource),
      ...exportedNames(formsSource),
      ...exportedNames(chartsSource),
      ...exportedNames(editorSource),
      ...exportedNames(editorFormsSource),
      ...exportedNames(hooksSource),
    ].toSorted();
    expect(catalog.exports.map((item) => item.name).toSorted()).toEqual(expected);
  });

  it("lists each export under the entry that exports it, and the react-hook-form fields and the charts under their own entries only", () => {
    const entries = {
      main: exportedNames(indexSource),
      forms: exportedNames(formsSource),
      charts: exportedNames(chartsSource),
      editor: exportedNames(editorSource),
      "editor-forms": exportedNames(editorFormsSource),
      hooks: exportedNames(hooksSource),
    };
    for (const item of catalog.exports) {
      // A type two entries export (`SelectOption`) is listed once for each, each with its own import line.
      expect(entries[item.entry], `${item.name} (${item.entry})`).toContain(item.name);
      expect(item.import, item.name).toContain(
        item.entry === "main" ? '"@primecoderin/fast-ui-react"' : `@primecoderin/fast-ui-react/${item.entry}"`,
      );
    }
    for (const name of entries.forms.filter((n) => /^Form[A-Z]/.test(n)))
      expect(entries.main, name).not.toContain(name);
    for (const name of [...entries.charts, ...entries.editor, ...entries["editor-forms"]])
      expect(entries.main, name).not.toContain(name);
  });

  it("lists every component's props, and marks components as Client Components", () => {
    // A component that takes no props at all has an empty list; every other one must have its props listed.
    const TAKES_NO_PROPS = new Set(["MenuSeparator", "ToolbarSeparator"]);
    const components = catalog.exports.filter((item) => item.kind === "component");
    expect(components.length).toBeGreaterThan(30);
    for (const component of components.filter((item) => TAKES_NO_PROPS.has(item.name))) {
      expect(component.props, component.name).toEqual([]);
      expect(component.client, component.name).toBe(true);
    }
    for (const component of components.filter((item) => !TAKES_NO_PROPS.has(item.name))) {
      expect(component.props?.length, component.name).toBeGreaterThan(0);
      expect(component.client, component.name).toBe(true);
    }
  });

  it("keeps the pure helpers server-safe", () => {
    for (const name of ["createTheme", "cn", "joinPhone", "splitPhone"]) {
      expect(catalog.exports.find((item) => item.name === name)?.client, name).toBe(false);
    }
  });

  it("gives every token a light value, and the colour tokens a utility", () => {
    for (const token of catalog.tokens) expect(token.light, token.name).toBeTruthy();
    expect(catalog.tokens.find((token) => token.name === "primary")?.utilities).toContain("bg-primary");
    expect(catalog.tokens.find((token) => token.name === "radius-md")?.utilities).toEqual(["rounded-md"]);
  });

  it("says which components need a Client Component parent, and why", () => {
    expect(findExport("Dialog")?.clientParent).toContain("onOpenChange");
    expect(findExport("FormTextField")?.clientParent).toContain("control");
    expect(findExport("Typography")?.clientParent).toBeUndefined();
    expect(tools.getExport("Dialog")).toContain("Render it from a Client Component");
  });

  it("rewrites the examples' imports to the package's", () => {
    for (const example of catalog.examples) expect(example.source, example.file).not.toContain("@/design-system");
  });
});

describe("the tools", () => {
  it("get_export lists a component's props with their types and defaults", () => {
    const button = tools.getExport("Button");
    expect(button).toContain('import { Button } from "@primecoderin/fast-ui-react";');
    expect(button).toMatch(/\| `variant` \| `[^`]*primary/);
    expect(button).toContain("| `isLoading` | `boolean` | no | `false` |");
  });

  it("get_export suggests the closest names for a typo", () => {
    expect(tools.getExport("Buton")).toContain("Did you mean: `Button`");
    expect(tools.getExport("drawer")).toContain("# Drawer (component)");
  });

  it("get_guide answers the topics and their aliases", () => {
    for (const topic of [
      "getting-started",
      "setup",
      "nextjs",
      "theming",
      "white-label",
      "csp",
      "forms",
      "conventions",
      "testing",
    ]) {
      expect(tools.getGuide(topic), topic).not.toContain("No guide named");
    }
    expect(tools.getGuide("nextjs")).toContain("App Router");
  });

  it("get_examples returns tested source with the package's imports", () => {
    const examples = tools.getExamples("Dialog");
    expect(examples).toContain('from "@primecoderin/fast-ui-react"');
    expect(examples).toContain("```tsx");
  });

  it("list_tokens filters by group and search_docs finds components by words", () => {
    expect(tools.listTokens({ group: "radius" })).toContain("rounded-md");
    expect(tools.search("date picker")).toContain("`DateTimePicker`");
    expect(tools.search("zzzz-nothing")).toContain("Nothing found");
  });

  it("get_overview gives the install line and the setup steps", () => {
    const overview = tools.overview();
    expect(overview).toContain("npm install @primecoderin/fast-ui-react");
    expect(overview).toContain("DesignSystemProvider");
    expect(overview).toContain('import "@primecoderin/fast-ui-react/styles.css"');
  });
});
