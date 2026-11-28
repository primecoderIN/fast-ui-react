# Layout and navigation

An app that imports `styles.css` has no Tailwind of its own, so the package lays pages out too:

| For                                                 | Use                                                                                                                                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Children in a row or a column, with a gap           | `Stack` (`direction`, `gap`, `align`, `justify`, `wrap`)                                                                                                                                |
| Equal columns, or as many as fit                    | `Grid` (`columns`, or `minColumnWidth` for cards that wrap by themselves)                                                                                                               |
| A page's content, centred and no wider than a limit | `Container` (`size`: `narrow`, `default`, `wide`, `full`)                                                                                                                               |
| A rule between groups                               | `Separator`                                                                                                                                                                             |
| Text that goes somewhere                            | `Link` (`render` takes the app's router link)                                                                                                                                           |
| The path to the current page                        | `Breadcrumbs`                                                                                                                                                                           |
| Sections that open and close                        | `Accordion` (several), `Collapsible` (one)                                                                                                                                              |
| A scrolling region with slim scrollbars             | `ScrollArea`                                                                                                                                                                            |
| A row of controls that is one Tab stop              | `Toolbar`, `ToolbarButton`, `ToolbarSeparator`                                                                                                                                          |
| Menus                                               | `Menu`, `ContextMenu` (a right click), `Menubar` and `MenubarMenu`; items: `MenuItem`, `MenuCheckboxItem`, `MenuRadioItem`, `MenuLinkItem`, `MenuSubmenu`, `MenuGroup`, `MenuSeparator` |
| The top navigation of a site                        | `NavigationMenu`                                                                                                                                                                        |
| The navigation down the side of an app              | `SideNav` (sections, groups, a collapsed form of icons)                                                                                                                                 |
| The frame of an app                                 | `AppShell` (a sticky header, the navigation beside the page, the page as `<main>`)                                                                                                      |
| The steps of a process                              | `Stepper`                                                                                                                                                                               |

`Stack`, `Grid` and `Container` take a gap in steps of 4px (`gap={4}` is 16px) rather than a class, so they work
with the ready-made stylesheet. A link in any of the navigation components takes `href`, or `render` for the app's
router link: `render={<RouterLink to="/orders" />}`; the component keeps its look and the router keeps the
navigation.

```tsx
import { useState } from "react";
import { AppShell, Container, SideNav, Stack, type SideNavProps } from "@primecoderin/fast-ui-react";

export function Layout({ sections }: { sections: SideNavProps["sections"] }) {
  const [navOpen, setNavOpen] = useState(false);
  return (
    <AppShell
      labels={{
        navigation: "Main navigation",
        openNavigation: "Open menu",
        closeNavigation: "Close menu",
        skipToContent: "Skip to content",
      }}
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      header={<strong>Acme</strong>}
      nav={<SideNav aria-label="Main" current="orders" onNavigate={() => setNavOpen(false)} sections={sections} />}
    >
      <Container>
        <Stack gap={6}>{/* the page */}</Stack>
      </Container>
    </AppShell>
  );
}
```

From the `md` breakpoint (768px) the navigation is a column beside the page, `--fast-size-sidenav` wide; below it
the navigation is a drawer that the header's menu button opens. The layout sizes are tokens: `size-header`,
`size-sidenav`, `size-sidenav-collapsed`, `container-max` and `z-sticky`, which `createTheme` can change.
