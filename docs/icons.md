# Icons

The icons are [lucide](https://lucide.dev), through `lucide-react`, which is a dependency of the package: an app that
imports icons from it shares the copy.

## Passing an icon to a component

Components that take an icon (`Button`, `MenuItem`, `IconTile`, `Stat`, `EmptyState`, `Dialog`, `Drawer`, `ToggleButton` ...) take a React element in
an `icon` prop, and size it by font size:

```tsx
import { Plus } from "lucide-react";
import { Button } from "@primecoderin/fast-ui-react";

<Button icon={<Plus />}>Add</Button>;
```

- **Icons are decorative.** The component hides them from assistive technology. A control that shows only an icon
  needs an `aria-label`: `<Button variant="icon" icon={<Plus />} aria-label="Add" />`.
- **Colour follows the text** (`currentColor`), so an icon takes the control's colour in every theme and state.
- Any React element works, so a different icon library or an inline SVG does too.

## One icon for each thing

`FAST_ICONS` names one icon for each thing an interface shows (`search`, `filter`, `add`, `edit`, `delete`, `download`,
`calendar`, `settings`, `check`, `warning`, `error`, `info` ...), so the same thing has the same icon on every
screen. Take an icon from it before picking one; `FastIconName` is the union of the names:

```tsx
import { FAST_ICONS, type FastIconName } from "@primecoderin/fast-ui-react";

const SearchIcon = FAST_ICONS.search;
const name: FastIconName = "search";
```

`FAST_ICONS` covers three general groups: common navigation (`dashboard`, `home`, `analytics`, `billing`, `users`,
`settings` ...), actions (`search`, `filter`, `add`, `edit`, `delete`, `download`, `calendar`, `arrow`) and status
(`bolt`, `check`, `close`, `warning`, `error`, `info`). Import directly from `lucide-react` for anything else.

## Right to left

lucide's icons do not mirror. An icon that means a direction (`arrow`, a chevron that means "next") must flip in a
right-to-left layout: add `rtl:rotate-180`, as the calendar's arrows do. See [Internationalization](internationalization.md).

## Size

An icon is sized by the font size of the component it sits in, so it scales with the type. To size one yourself,
give it a Tailwind size utility the stylesheet has (`size-4` is 16px; see [Styling and customization](customization.md)).
