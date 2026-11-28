"use client";

import { useEffect, useId, type ReactNode } from "react";
import { Menu as MenuIcon, X } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../../components/Button/Button";
import { Drawer } from "../Drawer/Drawer";

/** The width from which the navigation is a column beside the page instead of a drawer: Tailwind's `md`. */
const WIDE_QUERY = "(min-width: 48rem)";

/** The texts of the shell. The design system has no i18n, so the caller supplies them. */
export interface AppShellLabels {
  /** The drawer's accessible name on a narrow screen, e.g. "Main navigation". */
  navigation: string;
  /** Accessible name of the header button that opens the navigation on a narrow screen, e.g. "Open menu". */
  openNavigation: string;
  /**
   * Accessible name of the button at the top of the narrow screen's drawer that closes it, e.g. "Close menu". A
   * touch screen reader has no Escape key and cannot find the dimmed page to tap: this button is its way out.
   */
  closeNavigation: string;
  /** A link at the very start of the page that jumps past the header and navigation, e.g. "Skip to content". Leave it out for none. */
  skipToContent?: string | undefined;
}

export interface AppShellProps {
  /** The header: the app's name, search, the account menu. It is a sticky bar the page scrolls under. */
  header: ReactNode;
  /** The navigation, usually a SideNav. It is a column on a wide screen and the content of a drawer on a narrow one. */
  nav: ReactNode;
  /** The page. It is the `<main>`. */
  children: ReactNode;
  labels: AppShellLabels;
  /** Whether the navigation drawer is open (on a narrow screen). */
  navOpen: boolean;
  /** Called when the drawer should open or close: the header button, a click outside, Escape. */
  onNavOpenChange: (open: boolean) => void;
  /** Make the navigation column narrow, for icons only (pass the same to SideNav's `collapsed`). */
  navCollapsed?: boolean | undefined;
  className?: string | undefined;
}

/**
 * The frame of an application: a sticky header, the navigation down the side, and the page. From the `md`
 * breakpoint the navigation is a column beside the page (`--fast-size-sidenav` wide, `--fast-size-sidenav-collapsed`
 * when collapsed); on a narrower screen it is a drawer that the header's menu button opens and its own close button,
 * Escape or a tap on the page closes, and that closes by itself if the window grows. The page is a `<main>` that a
 * skip link reaches. The sizes are tokens.
 */
export const AppShell = ({
  header,
  nav,
  children,
  labels,
  navOpen,
  onNavOpenChange,
  navCollapsed = false,
  className,
}: AppShellProps) => {
  const mainId = useId();

  // A drawer left open while the window grows to the wide layout would hold the focus out of sight.
  useEffect(() => {
    const wide = window.matchMedia(WIDE_QUERY);
    const closeWhenWide = () => {
      if (wide.matches) onNavOpenChange(false);
    };
    wide.addEventListener("change", closeWhenWide);
    return () => {
      wide.removeEventListener("change", closeWhenWide);
    };
  }, [onNavOpenChange]);

  return (
    <div className={cn("flex min-h-dvh flex-col bg-canvas text-fg", className)}>
      {labels.skipToContent ? (
        <a
          href={`#${mainId}`}
          className="sr-only z-1300 rounded-md bg-surface px-4 py-2 text-body-sm font-medium text-primary-text shadow-md focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:ring-2 focus:ring-focus"
        >
          {labels.skipToContent}
        </a>
      ) : null}
      <header className="sticky top-0 z-(--fast-z-sticky) flex h-(--fast-size-header) shrink-0 items-center gap-2 border-b border-line bg-surface px-4">
        <Button
          variant="subtle"
          size="small"
          className="md:hidden"
          aria-label={labels.openNavigation}
          aria-expanded={navOpen}
          icon={<MenuIcon />}
          onClick={() => {
            onNavOpenChange(true);
          }}
        />
        {header}
      </header>
      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            "hidden shrink-0 border-e border-line bg-surface transition-[width] duration-200 ease-standard motion-reduce:transition-none md:block",
            navCollapsed ? "w-(--fast-size-sidenav-collapsed)" : "w-(--fast-size-sidenav)",
          )}
        >
          <div className="sticky top-(--fast-size-header) flex h-[calc(100dvh-var(--fast-size-header))] flex-col overflow-hidden">
            {nav}
          </div>
        </aside>
        <main id={mainId} tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {children}
        </main>
      </div>
      <Drawer
        open={navOpen}
        onOpenChange={onNavOpenChange}
        title={labels.navigation}
        hideTitle
        side="start"
        padding="none"
        className="md:hidden"
      >
        <div className="flex shrink-0 justify-end px-3 pt-3">
          <Button
            variant="subtle"
            size="small"
            aria-label={labels.closeNavigation}
            icon={<X />}
            onClick={() => {
              onNavOpenChange(false);
            }}
          />
        </div>
        {nav}
      </Drawer>
    </div>
  );
};
