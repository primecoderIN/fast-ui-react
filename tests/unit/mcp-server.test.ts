// The built MCP server, end to end: a real MCP client starts it over stdio, as a coding assistant would, lists
// its tools and calls them. Needs `npm run mcp:build` (which `npm test` runs first).
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "fast-ui-test", version: "0.0.0" });

/** The text of a tool's answer. */
const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content as { type: string; text: string }[];
  return { text: first?.text ?? "", isError: result.isError === true };
};

describe("the MCP server over stdio", () => {
  beforeAll(async () => {
    await client.connect(new StdioClientTransport({ command: "node", args: ["mcp/dist/server.js"] }));
  }, 20_000);

  afterAll(async () => {
    await client.close();
  });

  it("writes the CLI binary with LF line endings so the shebang works on macOS and Linux", () => {
    const bin = readFileSync(path.join(import.meta.dirname, "..", "..", "mcp", "dist", "server.js"), "utf8");
    expect(bin.startsWith("#!/usr/bin/env node\n")).toBe(true);
    expect(bin).not.toContain("\r");
  });

  it("introduces itself with instructions for the assistant", () => {
    expect(client.getServerVersion()?.name).toBe("fast-ui");
    expect(client.getInstructions()).toContain("get_export");
  });

  it("offers the tools, all read-only, and the guides as resources", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).toSorted()).toEqual([
      "get_examples",
      "get_export",
      "get_guide",
      "get_overview",
      "list_exports",
      "list_guides",
      "list_tokens",
      "search_docs",
    ]);
    for (const tool of tools) expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
    const { resources } = await client.listResources();
    expect(resources.map((resource) => resource.uri)).toContain("fast-ui://guides/getting-started");
  });

  it("answers a component's API and rejects invalid arguments", async () => {
    const drawer = await call("get_export", { name: "Drawer" });
    expect(drawer.isError).toBe(false);
    expect(drawer.text).toContain("| `side` |");
    const invalid = await call("list_exports", { kind: "widget" });
    expect(invalid.isError).toBe(true);
  });

  it("serves a guide as a resource", async () => {
    const { contents } = await client.readResource({ uri: "fast-ui://guides/getting-started" });
    expect(JSON.stringify(contents)).toContain("DesignSystemProvider");
  });
});
