## What changed and why

<!-- One topic per pull request. Link the issue it closes. -->

## How it was checked

- [ ] `npm run typecheck`
- [ ] `npm test` (unit tests, then every story light, dark and right to left)
- [ ] Checked in the browser (`npm run storybook`), including the keyboard

## Checklist

- [ ] A story for each variant and state, a `Keyboard` story, and `Interactions` if it is interactive
- [ ] No text of its own: every string arrives through props
- [ ] Tokens, not colour values; logical utilities so it mirrors in right to left
- [ ] Doc comments on the component and its props (the reference is generated from them)
- [ ] Exported from the right entry; the main entry reaches no optional package
- [ ] `docs/` updated, `CHANGELOG.md` has an entry under "Unreleased", and `npm run docs` has been run

## Breaking changes

<!-- A removed or renamed export, prop or token, or a changed default. "None" if none. -->
