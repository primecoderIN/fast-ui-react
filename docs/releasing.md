# Releasing

For maintainers. Releases follow [semantic versioning](https://semver.org) because every consuming app upgrades on
its own schedule: a token or prop that is renamed without a major version breaks them.

## What counts as which

| Change                                                                                        | Version |
| --------------------------------------------------------------------------------------------- | ------- |
| A fix that changes no export, prop or token                                                   | patch   |
| A new component, prop, token or entry                                                         | minor   |
| A removed or renamed export, prop or token; a changed default; a raised peer dependency range | major   |

## Steps

1. **Update `CHANGELOG.md`.** Move the items under "Unreleased" into a heading for the new version and date, in
   the [Keep a Changelog](https://keepachangelog.com) groups (Added, Changed, Deprecated, Removed, Fixed,
   Security). Start each breaking change with "**Breaking:**" and say what to do instead.
2. **Bump the version in both packages.** Update `version` in `package.json` and `mcp/package.json` to the same
   version (for example `npm version minor --no-git-tag-version` and the same in `mcp/package.json`): the MCP server's
   catalogue is generated from this package.
3. **Regenerate docs and lockfile.** Run `npm run docs` so `docs/components.md`, `llms.txt` and `llms-full.txt` carry
   the new version, and run `npm install --package-lock-only` if dependencies changed.
4. **Check everything.** Run `npm run typecheck`, then `npm test` (unit tests, every story light, dark and right to
   left, and SSR + hydration).
5. **Check what will ship.** Run `npm run build`, then `npm pack --dry-run` and `npm pack --dry-run -w mcp` to verify
   the files (`dist/`, `docs/`, `CHANGELOG.md`, `LICENSE`, `llms.txt`, `llms-full.txt`, `package.json`, `README.md`
   for the main package; `dist/` and `catalog.json` for the MCP server). Both `package.json` files set
   `"publishConfig": { "access": "public" }`.
6. **Commit and tag.** Commit the version bump, changelog and regenerated docs on `master`, then create an annotated
   tag `v<version>` (e.g. `git tag -a v0.2.0 -m "v0.2.0"`).
7. **Publish.** Push the commit and tag (`git push origin master --follow-tags`). Pushing a `v*` tag triggers
   `.github/workflows/release.yml`, which verifies the tag matches both `package.json` versions, runs checks and
   publishes both `@primecoderin/fast-ui-react` and `@primecoderin/fast-ui-react-mcp` with npm provenance. To publish manually instead,
   run `npm publish` and `npm publish -w mcp` (each package's `prepack` builds it first). For a private feed, set
   `"publishConfig": { "registry": "https://<your-feed-address>/" }`.
8. **Release notes.** Create the GitHub Release for the tag from the changelog entry.

Deprecate rather than delete: mark an export `@deprecated` in its doc comment for one minor version before a major
removes it.
