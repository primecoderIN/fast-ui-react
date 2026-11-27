# Accessibility

The package aims at WCAG 2.2 level AA. This page says what is built in, how it is checked and what it cannot
promise, so an app can plan its own testing.

## What the components do

- **Behaviour from Base UI.** Menus, selects, dialogs, tabs, tooltips, sliders and the other composite widgets
  take their roles, states and keyboard handling from [Base UI](https://base-ui.com/react/overview/accessibility),
  which follows the WAI-ARIA Authoring Practices.
- **Keyboard.** Every control works without a mouse: Tab and Shift+Tab move between controls, Enter or Space
  activates, the arrow keys move inside menus, lists, tabs, radio groups, calendars and trees, and Escape closes
  a popup and returns the focus to what opened it. Dialogs and panels keep the focus inside while open. The
  keys of right-to-left layouts are mirrored.
- **Focus.** A visible focus ring (`ring-focus`) shows for keyboard focus only.
- **Contrast.** Text meets 4.5:1 (large text 3:1) in the light and dark themes. Where the brand colour is too pale
  for text, its darker `-text` shade is used. A tenant's own primary colour is not checked: an app
  that lets tenants pick one (see [Theme, branding and tokens](theming.md)) is responsible for its contrast.
- **Names and messages.** A form field's label, hint and error message are tied to its control, and an error is
  announced when it appears. A control with no visible text takes an `aria-label`, and decorative icons are hidden
  from assistive technology.
- **Motion.** Animation stops for a visitor who asks for reduced motion (`prefers-reduced-motion`): a global rule
  in the stylesheet, plus the carousel's autoplay.
- **Layout.** Layouts reflow at narrow widths (the `sm` breakpoint, 640px), and the stylesheet does not lock the page's zoom.

## How it is checked

Every story, which is every component state, is rendered three times: light, dark and right to left. Each run
fails on an axe violation (`@storybook/addon-a11y` with `test: "error"`). Keyboard stories press the real keys,
and each component's `Interactions` story exercises its behaviour. The checks run in Chromium; see
[Browser support](browser-support.md).

## What it does not promise

- **Automated checks find only part of the problems.** axe finds roughly a third to a half of WCAG issues. The
  suite does not replace a screen reader pass, and no manual assistive-technology audit is recorded for this
  version. Test the pages an app composes, as a component's accessibility does not make a page accessible.
- **The app supplies the words.** Labels, error messages, alt text and page structure (headings, landmarks) are
  the app's; the package has no text of its own to get wrong. See [Internationalization](internationalization.md).
- **Charts are visual.** Each chart has an accessible name and a visually hidden data table that a screen reader
  reads instead of the drawing, so the data you pass is the data announced. See [Charts](charts.md).
- **Windows high contrast** (forced colors) is not tested yet.

## Reporting a problem

Open an issue with the component, what an assistive technology said or did, and the browser and screen reader.
An accessibility defect in a component is treated as a bug.
