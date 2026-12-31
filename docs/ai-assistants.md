# AI coding assistants

Two things help an assistant (Claude Code, Cursor, Copilot, Windsurf and others) use the package correctly: the
`llms.txt` files, which need no setup, and an MCP server, which answers questions on demand. Both are generated from
the source, so they match the version installed.

## llms.txt, llms-full.txt, and SKILL.md

The package ships three plain Markdown files for AI coding assistants:

- **`SKILL.md`** is a compact agent skill guide (with YAML frontmatter) covering setup, all six entries, prop
  conventions, theming, and MCP tool usage.
- **`llms.txt`** is a short index following the [llms.txt](https://llmstxt.org) convention: the rules to know before
  writing code (what to import, no built-in text, tokens instead of colour values) and a link with one line to each
  guide.
- **`llms-full.txt`** is the guides, the design tokens and the reference of every component with its props, in one
  file, for loading whole into a context window.

They are in the installed package, so a project can point its assistant at them without a network:

```
node_modules/@primecoderin/fast-ui-react/SKILL.md
node_modules/@primecoderin/fast-ui-react/llms.txt
node_modules/@primecoderin/fast-ui-react/llms-full.txt
```

For example, in a `CLAUDE.md` or `AGENTS.md`: "UI components come from `@primecoderin/fast-ui-react`; read
`node_modules/@primecoderin/fast-ui-react/llms.txt` before using them." Or give the files to a tool that takes documentation
as a file or a URL. In this repository, `npm run docs` regenerates them.

## The MCP server

`@primecoderin/fast-ui-react-mcp` gives Claude Code, Cursor, VS Code and other assistants the library's exact API: every
component's props with types and defaults, the tokens, these guides and tested examples. Add it once:

```bash
claude mcp add fast-ui -- npx -y @primecoderin/fast-ui-react-mcp
```

Other clients, and what it offers: [the MCP server's README](https://github.com/primecoderIN/fast-ui-react/blob/master/mcp/README.md).

## Which one

|          | llms.txt                                                           | MCP server                                                  |
| -------- | ------------------------------------------------------------------ | ----------------------------------------------------------- |
| Setup    | none: a file in `node_modules`                                     | one command, and `npx` at run time                          |
| Cost     | the file's tokens whenever it is loaded (`llms-full.txt` is large) | only the answer to each question                            |
| Best for | a rule in the project's instructions; tools without MCP            | looking up one component's props or an example while coding |
