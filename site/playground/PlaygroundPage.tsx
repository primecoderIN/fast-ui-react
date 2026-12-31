import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Check, Moon, Palette, Sun } from "lucide-react";
import {
  Button,
  Container,
  DesignSystemProvider,
  EmptyState,
  SearchInput,
  Tag,
  type TextDirection,
  type ThemeMode,
} from "@/design-system";
import { BRAND_PRESETS, PACKAGE_VERSION, type BrandPreset } from "../data";
import { PlaygroundFilterProvider, matchesQuery } from "./DemoCard";
import { ALL_PLAYGROUND_COMPONENTS, ALL_PLAYGROUND_HOOKS, PLAYGROUND_SECTIONS } from "./sections-meta";
import { ButtonsActionsSection } from "./sections/ButtonsActionsSection";
import { ChartsSection } from "./sections/ChartsSection";
import { DataTablesListsSection } from "./sections/DataTablesListsSection";
import { DatesTimeSection } from "./sections/DatesTimeSection";
import { EnterpriseAiSection } from "./sections/EnterpriseAiSection";
import { FeedbackDisplaySection } from "./sections/FeedbackDisplaySection";
import { FormsPlainSection } from "./sections/FormsPlainSection";
import { HooksSection } from "./sections/HooksSection";
import { LayoutNavigationSection } from "./sections/LayoutNavigationSection";
import { OverlaysMenusSection } from "./sections/OverlaysMenusSection";
import { ReactHookFormSection } from "./sections/ReactHookFormSection";
import { RichEditorSection } from "./sections/RichEditorSection";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function getInitialTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0 rounded-md shadow-sm">
      <rect width="32" height="32" rx="8" fill="#101d27" />
      <path d="M9 9h14v4.5H13.5v3.5h8v4.5h-8V25H9V9z" fill="var(--fast-primary)" />
      <circle cx="22.5" cy="22.5" r="2.5" fill="var(--fast-accent)" />
    </svg>
  );
}

const SECTION_RENDERERS: Record<string, () => ReactNode> = {
  "buttons-actions": () => <ButtonsActionsSection />,
  "forms-plain": () => <FormsPlainSection />,
  "dates-time": () => <DatesTimeSection />,
  "feedback-display": () => <FeedbackDisplaySection />,
  "data-tables": () => <DataTablesListsSection />,
  "overlays-menus": () => <OverlaysMenusSection />,
  "layout-navigation": () => <LayoutNavigationSection />,
  "enterprise-ai": () => <EnterpriseAiSection />,
  charts: () => <ChartsSection />,
  editor: () => <RichEditorSection />,
  "react-hook-form": () => <ReactHookFormSection />,
  hooks: () => <HooksSection />,
};

export function PlaygroundPage() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [providerTheme, setProviderTheme] = useState<ThemeMode>(getInitialTheme);
  const [direction, setDirection] = useState<TextDirection>("ltr");
  const [brand, setBrand] = useState<BrandPreset>(() => BRAND_PRESETS[0]!);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  useIsomorphicLayoutEffect(() => {
    if (providerTheme !== themeMode) {
      setThemeMode(providerTheme);
    }
  }, [providerTheme, themeMode]);

  const handleThemeChange = (next: ThemeMode) => {
    setThemeMode(next);
    setProviderTheme(next);
    try {
      window.localStorage.setItem("fast-ui-site-theme", next);
    } catch {
      // Ignore storage restrictions.
    }
  };

  const visibleSections = PLAYGROUND_SECTIONS.filter((section) => {
    if (activeCategory !== "all" && section.id !== activeCategory) return false;
    return matchesQuery(query, [section.title, section.description, section.entryLabel, ...section.components]);
  });

  const totalItems = ALL_PLAYGROUND_COMPONENTS.length + ALL_PLAYGROUND_HOOKS.length;

  const matchedComponentCount =
    query.trim() === ""
      ? activeCategory === "all"
        ? totalItems
        : (PLAYGROUND_SECTIONS.find((s) => s.id === activeCategory)?.components.length ?? 0)
      : visibleSections.reduce(
          (sum, section) =>
            sum + section.components.filter((name) => matchesQuery(query, [name, section.title])).length,
          0,
        );

  return (
    <DesignSystemProvider themeMode={providerTheme} direction={direction} branding={brand.branding}>
      <div className="min-h-screen bg-page text-fg">
        <a
          href="#playground-main"
          className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-200 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-on-primary focus:shadow-md"
        >
          Skip to playground
        </a>

        {/* Sticky top bar */}
        <header className="sticky top-0 z-(--fast-z-sticky) border-b border-line bg-surface/95 shadow-sm backdrop-blur-md">
          <Container size="wide" className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <a
                href="../"
                className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-caption font-semibold text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                Home
              </a>
              <span aria-hidden="true" className="h-4 w-px bg-line" />
              <BrandMark />
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-body font-bold tracking-[-0.02em] text-fg">Full Playground</span>
                <Tag tone="brand" size="small" strong className="hidden sm:inline-flex">
                  v{PACKAGE_VERSION}
                </Tag>
                <Tag tone="neutral" size="small" className="hidden md:inline-flex">
                  {ALL_PLAYGROUND_COMPONENTS.length} components · {ALL_PLAYGROUND_HOOKS.length} hooks
                </Tag>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-label={`Switch text direction to ${direction === "ltr" ? "RTL" : "LTR"}`}
                onClick={() => setDirection((d) => (d === "ltr" ? "rtl" : "ltr"))}
                className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-2.5 text-caption font-semibold text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                {direction.toUpperCase()}
              </button>

              <button
                type="button"
                aria-label={`Switch to ${themeMode === "dark" ? "light" : "dark"} mode`}
                onClick={() => handleThemeChange(themeMode === "dark" ? "light" : "dark")}
                className="inline-flex size-9 items-center justify-center rounded-md border border-line bg-surface text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                {themeMode === "dark" ? (
                  <Sun aria-hidden="true" className="size-4" />
                ) : (
                  <Moon aria-hidden="true" className="size-4" />
                )}
              </button>

              <a
                href="../storybook/"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-caption font-semibold text-on-primary no-underline shadow-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <BookOpen aria-hidden="true" className="size-3.5" />
                Storybook
              </a>
            </div>
          </Container>

          {/* Runtime brand & search bar */}
          <div className="border-t border-line-subtle bg-faint/90">
            <Container
              size="wide"
              className="flex flex-col gap-3 py-2.5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tenant brand presets">
                <span className="me-1 inline-flex items-center gap-1.5 text-caption font-semibold text-fg-secondary">
                  <Palette aria-hidden="true" className="size-3.5 text-primary-text" />
                  Brand:
                </span>
                {BRAND_PRESETS.map((preset) => {
                  const active = preset.id === brand.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBrand(preset)}
                      className={
                        active
                          ? "inline-flex items-center gap-1.5 rounded-pill border border-primary bg-primary-light px-2.5 py-1 text-caption font-semibold text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                          : "inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-2.5 py-1 text-caption font-medium text-fg-body hover:border-line-strong hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                      }
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex size-3 items-center justify-center rounded-full"
                        style={{ backgroundColor: preset.swatch }}
                      >
                        {active ? (
                          <Check className="size-2" style={{ color: preset.branding?.onPrimary ?? "#111827" }} />
                        ) : null}
                      </span>
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 lg:w-80">
                <SearchInput
                  aria-label="Filter components and hooks by name"
                  clearLabel="Clear filter"
                  placeholder="Filter 182 components & 29 hooks (e.g. PromptInput, TreeTable, useHotkeys)..."
                  size="small"
                  value={query}
                  onValueChange={setQuery}
                  className="w-full"
                />
              </div>
            </Container>
          </div>
        </header>

        <Container size="wide" className="py-6 lg:py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
            {/* Desktop sidebar categories */}
            <aside aria-label="Component categories" className="hidden lg:block">
              <div className="sticky top-32 flex flex-col gap-1">
                <button
                  type="button"
                  aria-current={activeCategory === "all" ? "page" : undefined}
                  onClick={() => setActiveCategory("all")}
                  className={
                    activeCategory === "all"
                      ? "flex items-center justify-between rounded-md bg-primary-light px-3 py-2 text-start text-body-sm font-semibold text-primary-text"
                      : "flex items-center justify-between rounded-md px-3 py-2 text-start text-body-sm font-medium text-fg-secondary hover:bg-subtle hover:text-fg"
                  }
                >
                  <span>All Categories</span>
                  <span className="text-micro tabular-nums">{totalItems}</span>
                </button>

                {PLAYGROUND_SECTIONS.map((section) => {
                  const isActive = activeCategory === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setActiveCategory(section.id)}
                      className={
                        isActive
                          ? "flex items-center justify-between rounded-md bg-primary-light px-3 py-2 text-start text-body-sm font-semibold text-primary-text"
                          : "flex items-center justify-between rounded-md px-3 py-2 text-start text-body-sm font-medium text-fg-secondary hover:bg-subtle hover:text-fg"
                      }
                    >
                      <span className="truncate">{section.shortTitle}</span>
                      <span className="ms-2 shrink-0 text-micro tabular-nums">{section.components.length}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main content */}
            <main id="playground-main" className="min-w-0">
              <div className="mb-6 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="m-0 text-h2 text-fg">All 182 Components &amp; 29 Hooks — Interactive Playground</h1>
                  <Tag tone="brand" size="small">
                    Showing {matchedComponentCount} item{matchedComponentCount === 1 ? "" : "s"}
                  </Tag>
                </div>
                <p className="m-0 text-body text-fg-secondary">
                  Every component and hook across all 6 package entries (<code className="font-mono text-fg">main</code>
                  , <code className="font-mono text-fg">/forms</code>,{" "}
                  <code className="font-mono text-fg">/charts</code>, <code className="font-mono text-fg">/editor</code>
                  , <code className="font-mono text-fg">/editor-forms</code>,{" "}
                  <code className="font-mono text-fg">/hooks</code>) running live under one{" "}
                  <code className="font-mono text-fg">DesignSystemProvider</code>.
                </p>
              </div>

              {/* Mobile / tablet category switcher */}
              <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden" role="navigation" aria-label="Categories">
                <Button
                  variant={activeCategory === "all" ? "primary" : "secondary"}
                  size="small"
                  onClick={() => setActiveCategory("all")}
                >
                  All ({totalItems})
                </Button>
                {PLAYGROUND_SECTIONS.map((section) => (
                  <Button
                    key={section.id}
                    variant={activeCategory === section.id ? "primary" : "secondary"}
                    size="small"
                    onClick={() => setActiveCategory(section.id)}
                  >
                    {section.shortTitle} ({section.components.length})
                  </Button>
                ))}
              </div>

              <PlaygroundFilterProvider value={query}>
                {visibleSections.length === 0 ? (
                  <EmptyState
                    title={`No components match "${query}"`}
                    description="Try another component name, entry (/forms, /charts, /editor), or clear the filter."
                    action={
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => {
                          setQuery("");
                          setActiveCategory("all");
                        }}
                      >
                        Reset filters
                      </Button>
                    }
                  />
                ) : (
                  <div className="flex flex-col gap-10">
                    {visibleSections.map((section) => (
                      <section key={section.id} id={section.id} aria-labelledby={`sec-${section.id}`}>
                        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2.5">
                          <div>
                            <h2 id={`sec-${section.id}`} className="m-0 text-h3 text-fg">
                              {section.title}
                            </h2>
                            <p className="m-0 mt-0.5 text-caption text-fg-secondary">{section.description}</p>
                          </div>
                          <Tag tone="neutral" size="small">
                            {section.components.length} {section.id === "hooks" ? "hooks" : "components"} ·{" "}
                            {section.entryLabel}
                          </Tag>
                        </div>
                        {SECTION_RENDERERS[section.id]?.()}
                      </section>
                    ))}
                  </div>
                )}
              </PlaygroundFilterProvider>
            </main>
          </div>
        </Container>
      </div>
    </DesignSystemProvider>
  );
}
