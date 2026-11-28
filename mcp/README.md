# @primecoderin/fast-ui-react-mcp

An [MCP](https://modelcontextprotocol.io) server that teaches coding assistants (Claude Code, Cursor, VS Code
Copilot, Windsurf, and any MCP client) how to use **@primecoderin/fast-ui-react**: what to import, every component's exact
props, the design tokens, the setup and theming guides, and tested examples. Everything it says is generated from
the library's source, so it matches the version it ships with.

## Add it to your assistant

It runs with `npx`; nothing to install in your app.

**Claude Code**

```bash
claude mcp add fast-ui -- npx -y @primecoderin/fast-ui-react-mcp
```

**Cursor** (`.cursor/mcp.json`) and **Windsurf** (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "fast-ui": { "command": "npx", "args": ["-y", "@primecoderin/fast-ui-react-mcp"] }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "fast-ui": { "type": "stdio", "command": "npx", "args": ["-y", "@primecoderin/fast-ui-react-mcp"] }
  }
}
```

Then ask your assistant, for example: "Add a filter drawer with a status select to this page using fast-ui", or
"Theme the app for tenant Acme with primary #6d28d9 and 4px corners".

## What it offers

| Tool                       | Answers                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `get_overview`             | What the library is, how to install and set it up, and how to use these tools.                                                         |
| `list_exports`             | Every component, hook, function, type and constant, and where to import it from.                                                       |
| `get_export`               | One export in full: for a component, every prop with its type, whether it is required, its default and its doc, and the types it uses. |
| `get_examples`             | Tested usage of a component (the library's stories, which run light, dark and right to left with an accessibility check).              |
| `list_tokens`              | The design tokens with light, dark and right-to-left values and the Tailwind utility of each.                                          |
| `list_guides`, `get_guide` | Getting started, Next.js, theming and white label, CSP nonce, forms, prop conventions, testing.                                        |
| `search_docs`              | Keyword search across exports, guides and tokens.                                                                                      |

Every tool is read-only and works offline. The guides are also served as resources (`fast-ui://guides/<topic>`).

## Develop

From the repository root: `npm run mcp:build` writes `mcp/catalog.json` from the library's source and compiles
the server to `mcp/dist/`. `npm test` builds it and runs its tests (`tests/unit/mcp*.test.ts`), including one
that starts the server and talks to it as an MCP client. Try it by hand with the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node mcp/dist/server.js
```

Publish it with `npm publish --workspace mcp` (its `prepack` regenerates the catalogue and builds), with the same
version as the library.
