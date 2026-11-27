# Releasing

For maintainers. Releases follow [semantic versioning](https://semver.org) because every consuming app upgrades on
its own schedule: a token or prop that is renamed without a major version breaks them. While the version is below
1.0.0, a minor version may include breaking changes, and the changelog says so.

## What counts as which

| Change | Version |
| --- | --- |
| A fix that changes no export, prop or token | patch |
| A new component, prop, token or entry | minor |
| A removed or renamed export, prop or token; a changed default; a raised peer dependency range | major (minor before 1.0.0) |

## Steps

1. **Update `CHANGELOG.md`.** Move the items under "Unreleased" into a heading for the new version and date, in
   the [Keep a Changelog](https://keepachangelog.com) groups (Added, Changed, Deprecated, Removed, Fixed,
   Security). Start each breaking change with "**Breaking:**" and say what to do instead.
2. **Check everything.** `npm run typecheck`, then `npm test` (the unit tests, then every story light, dark and
   right to left).
3. **Check what will ship.** `npm run build`, then `npm pack --dry-run` lists the files: `dist/`, `docs/`,
   `CHANGELOG.md`, `LICENSE`, `llms.txt` and `llms-full.txt` (`files` in `package.json`), plus `package.json` and
   `README.md`, which npm always includes.
4. **Version.** `npm version patch`, `minor` or `major`. It commits and tags in a git repository. Keep
   `mcp/package.json` at the same version: the MCP server's catalogue is generated from this package.
5. **Name and registry.** `name` in `package.json` is the package's name; a scoped name (`@scope/name`) is
   private on npmjs.com unless published with `--access public`. For a private feed (Azure Artifacts, GitHub
   Packages), add its address to `package.json`:
   ```json
   "publishConfig": { "registry": "https://<your-feed-address>/" }
   ```
   and sign in to it with `npm login` or the feed's `.npmrc` instructions.
6. **Publish.** `npm publish` for the package, and `npm publish -w mcp` for the MCP server. `prepack` runs the
   build (and, for the MCP server, regenerates its catalogue) first.
7. **Push the commit and the tag**, and write the release notes from the changelog.

Deprecate rather than delete: mark an export `@deprecated` in its doc comment for one minor version before a major
removes it.
