import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Boxes,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  Moon,
  Package,
  Paintbrush,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  XCircle,
  Zap,
} from "lucide-react";
import {
  Button,
  Card,
  CodeSnippet,
  Container,
  DesignSystemProvider,
  IconTile,
  Link,
  Stat,
  StatGroup,
  StatusBadge,
  Tabs,
  Tag,
  type IconTileTone,
  type TextDirection,
  type ThemeMode,
} from "@/design-system";
import {
  BRAND_PRESETS,
  CODE_LLMS_TXT,
  CODE_MCP_CLAUDE,
  CODE_MCP_CURSOR,
  CODE_MCP_VSCODE,
  CODE_NEXTJS_TAILWIND,
  CODE_QUICK_START,
  CODE_THEMING,
  COMPARISONS,
  COMPONENT_CATEGORIES,
  GITHUB_URL,
  MCP_NPM_URL,
  MCP_TOOLS,
  NPM_URL,
  PACKAGE_ENTRIES,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  PLAYGROUND_URL,
  STORYBOOK_URL,
  storyUrl,
  type BrandPreset,
} from "./data";
import { Playground } from "./Playground";

const COPY_LABELS = { copy: "Copy code", copied: "Copied" } as const;

const PRIMARY_LINK_CLS =
  "inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-body-sm font-semibold text-on-primary shadow-primary no-underline transition-[background-color,box-shadow,translate] duration-200 ease-standard hover:-translate-y-px hover:bg-primary-hover active:translate-y-0 active:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page";

const SECONDARY_LINK_CLS =
  "inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-body-sm font-semibold text-fg-body no-underline transition-colors duration-200 ease-standard hover:border-primary hover:text-primary-text active:bg-primary-pale focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page";

interface FeaturePillar {
  title: string;
  description: string;
  icon: ReactNode;
  tone: IconTileTone;
  docsId: string;
  linkText: string;
}

const FEATURES: readonly FeaturePillar[] = [
  {
    title: "Accessible by Construction",
    description:
      "Built on Base UI primitives with WCAG AA contrast tokens. Every story runs axe checks in Light, Dark, and RTL alongside real keyboard tests.",
    icon: <Accessibility />,
    tone: "brand",
    docsId: "guides-accessibility--docs",
    linkText: "Accessibility guide",
  },
  {
    title: "Runtime Multi-Tenant Branding",
    description:
      "One createTheme() call updates primary ramps, tints, focus rings, fonts, radii, and chart colours at runtime — per app or per tenant, with CSP nonce support.",
    icon: <Paintbrush />,
    tone: "reserved",
    docsId: "guides-theming--docs",
    linkText: "Theming & tokens",
  },
  {
    title: "Zero Built-in Copy & Native RTL",
    description:
      "Components hold no hard-coded strings — every label arrives through props for any i18n library, and CSS logical utilities mirror layouts automatically.",
    icon: <Globe />,
    tone: "sky",
    docsId: "guides-internationalization--docs",
    linkText: "i18n & RTL guide",
  },
  {
    title: "Zero CSS-in-JS Runtime",
    description:
      "Import one static styles.css (bundled Inter variable font included) with zero Tailwind setup, or import foundation.css into an existing Tailwind CSS 4 app.",
    icon: <Zap />,
    tone: "warning",
    docsId: "guides-customization--docs",
    linkText: "Styling & CSS",
  },
  {
    title: "Five Modular Entry Points",
    description:
      "Optional peers stay isolated: react-hook-form (/forms), Recharts (/charts), and TipTap (/editor) are never pulled into the main bundle.",
    icon: <Boxes />,
    tone: "success",
    docsId: "guides-architecture--docs",
    linkText: "Architecture guide",
  },
  {
    title: "React 19 & Next.js Ready",
    description:
      'ESM-only, compiled with the React Compiler, explicit "use client" boundaries for Server Components, and SSR + Chromium hydration verified.',
    icon: <Server />,
    tone: "info",
    docsId: "guides-nextjs--docs",
    linkText: "Next.js guide",
  },
  {
    title: "Built for AI Coding Assistants",
    description:
      "Ships llms.txt, llms-full.txt, and an offline MCP server (@primecoderin/fast-ui-react-mcp) generated directly from source types and doc comments.",
    icon: <Bot />,
    tone: "accent",
    docsId: "guides-ai-assistants--docs",
    linkText: "AI assistants guide",
  },
];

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

function SectionHeading({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description: string;
  id?: string;
}) {
  return (
    <div className="mb-8 flex max-w-2xl flex-col gap-2">
      <span className="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">{eyebrow}</span>
      <h2 id={id} className="text-h2 text-fg">
        {title}
      </h2>
      <p className="text-body-lg text-fg-secondary">{description}</p>
    </div>
  );
}

export function App() {
  // Keep initial render markup deterministic ("light") so pre-rendered HTML hydrates cleanly, while
  // passing the pre-paint theme attribute to DesignSystemProvider to avoid a flash or spurious transition.
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [providerTheme, setProviderTheme] = useState<ThemeMode>(getInitialTheme);
  const [direction, setDirection] = useState<TextDirection>("ltr");
  const [brand, setBrand] = useState<BrandPreset>(() => BRAND_PRESETS[0]!);
  const [codeTab, setCodeTab] = useState("quick-start");
  const [aiTab, setAiTab] = useState("claude");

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

  return (
    <DesignSystemProvider themeMode={providerTheme} direction={direction} branding={brand.branding}>
      <div className="min-h-screen bg-page text-fg">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-200 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-on-primary focus:shadow-md"
        >
          Skip to main content
        </a>

        {/* Sticky Navigation Header */}
        <header className="sticky top-0 z-(--fast-z-sticky) border-b border-line bg-surface/95 shadow-sm backdrop-blur-md">
          <Container size="default" className="flex h-16 items-center justify-between gap-4">
            <a
              href="#top"
              className="flex min-w-0 items-center gap-2.5 rounded-sm text-fg no-underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <BrandMark />
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-body font-bold tracking-[-0.02em] text-fg">fast-ui-react</span>
                <Tag tone="brand" size="small" strong className="hidden sm:inline-flex">
                  v{PACKAGE_VERSION}
                </Tag>
              </div>
            </a>

            <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
              <a
                href={PLAYGROUND_URL}
                className="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                Full Playground
              </a>
              <a
                href="#features"
                className="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                Features
              </a>
              <a
                href="#quick-start"
                className="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                Quick Start
              </a>
              <a
                href="#components"
                className="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                Components
              </a>
              <a
                href="#ai"
                className="rounded-sm px-2.5 py-1.5 text-body-sm font-medium text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                AI &amp; MCP
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Button
                variant="subtle"
                size="small"
                aria-label={direction === "ltr" ? "Switch to right-to-left layout" : "Switch to left-to-right layout"}
                onClick={() => {
                  setDirection((prev) => (prev === "ltr" ? "rtl" : "ltr"));
                }}
              >
                {direction === "ltr" ? "RTL" : "LTR"}
              </Button>
              <Button
                variant="subtle"
                size="small"
                aria-label={themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                icon={themeMode === "dark" ? <Sun /> : <Moon />}
                onClick={() => {
                  handleThemeChange(themeMode === "dark" ? "light" : "dark");
                }}
              />
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-7.5 items-center gap-1 rounded-md px-2.5 text-caption font-semibold text-fg-secondary no-underline transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none sm:inline-flex"
              >
                GitHub
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
              <a
                href={STORYBOOK_URL}
                className="inline-flex h-8.5 items-center gap-1.5 rounded-md bg-primary px-3 text-caption font-semibold text-on-primary no-underline shadow-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none"
              >
                <BookOpen aria-hidden="true" className="size-3.5" />
                Storybook
              </a>
            </div>
          </Container>
        </header>

        <main id="main-content">
          {/* Hero Section */}
          <section id="top" className="site-hero-backdrop border-b border-line-subtle pt-14 pb-16 sm:pt-20 sm:pb-20">
            <Container size="default" className="flex flex-col items-center text-center">
              <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
                <StatusBadge tone="info" size="small" dot>
                  v{PACKAGE_VERSION} Stable
                </StatusBadge>
                <Tag tone="neutral" size="small">
                  React 19
                </Tag>
                <Tag tone="neutral" size="small">
                  Base UI
                </Tag>
                <Tag tone="neutral" size="small">
                  Tailwind CSS 4
                </Tag>
                <Tag tone="neutral" size="small">
                  TypeScript ESM
                </Tag>
                <Tag tone="neutral" size="small">
                  MIT License
                </Tag>
              </div>

              <h1 className="max-w-4xl text-[clamp(2.25rem,5vw,3.35rem)] leading-[1.08] font-black tracking-[-0.03em] text-fg">
                Accessible React 19 UI, built for <span className="text-primary-text">real applications</span>.
              </h1>

              <p className="mt-5 max-w-2xl text-body-lg text-fg-secondary">
                <code className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-body-sm text-fg">
                  {PACKAGE_NAME}
                </code>{" "}
                pairs <strong>Base UI</strong> accessibility with <strong>Tailwind CSS 4</strong> static tokens — 182
                components and patterns, forms, charts, rich text editing, AI chat primitives, Light/Dark/RTL testing,
                runtime multi-tenant branding, and built-in MCP +{" "}
                <code className="font-mono text-body-sm text-fg">llms.txt</code> docs.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href={PLAYGROUND_URL} className={PRIMARY_LINK_CLS}>
                  Open 182-Component Playground
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </a>
                <a href={STORYBOOK_URL} className={SECONDARY_LINK_CLS}>
                  <BookOpen aria-hidden="true" className="size-4" />
                  Live Storybook
                </a>
                <a href={NPM_URL} target="_blank" rel="noopener noreferrer" className={SECONDARY_LINK_CLS}>
                  <Package aria-hidden="true" className="size-4" />
                  View on npm
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              </div>

              {/* Copyable install command */}
              <div className="mt-8 w-full max-w-lg text-start">
                <CodeSnippet
                  code={`npm install ${PACKAGE_NAME}`}
                  language="bash"
                  labels={{ copy: "Copy install command", copied: "Copied" }}
                />
                <p className="mt-2 text-center text-caption text-fg-tertiary">
                  Needs React 19 (<code className="font-mono">react</code> &amp;{" "}
                  <code className="font-mono">react-dom</code>) and nothing else. Optional entries stay tree-shaken
                  until imported.
                </p>
              </div>

              {/* Key metrics strip built with fast-ui StatGroup */}
              <div className="mt-12 w-full text-start">
                <StatGroup aria-label="Package highlights" variant="strip" className="shadow-card">
                  <Stat
                    value="182"
                    label="Components & patterns"
                    description="Forms, tables, overlays, AI, charts & editor"
                  />
                  <Stat value="6" label="Modular entries" description="Optional peers only when imported" />
                  <Stat
                    value={<span className="whitespace-nowrap">0 B</span>}
                    label="CSS-in-JS runtime"
                    description="Static stylesheet + CSS variables"
                  />
                  <Stat value="3×" label="Automated a11y matrix" description="Axe-tested Light, Dark & RTL + SSR" />
                </StatGroup>
              </div>
            </Container>
          </section>

          {/* Interactive Playground Section */}
          <section
            id="playground"
            aria-labelledby="playground-heading"
            className="site-section-tint scroll-mt-16 py-16 sm:py-20"
          >
            <Container size="default">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex max-w-2xl flex-col gap-2">
                  <span className="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    Interactive Preview
                  </span>
                  <h2 id="playground-heading" className="text-h2 text-fg">
                    Built with itself — try theming, Dark mode &amp; RTL live
                  </h2>
                  <p className="text-body-lg text-fg-secondary">
                    Every control below is rendered directly from @primecoderin/fast-ui-react. Pick a tenant brand
                    colour, switch themes, or open the dedicated playground covering all 182 components.
                  </p>
                </div>
                <a href={PLAYGROUND_URL} className={PRIMARY_LINK_CLS}>
                  All 182 Components Playground
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </a>
              </div>
              <Playground
                themeMode={themeMode}
                onThemeModeChange={handleThemeChange}
                direction={direction}
                onDirectionChange={setDirection}
                brand={brand}
                onBrandChange={setBrand}
              />
            </Container>
          </section>

          {/* Feature Pillars Section */}
          <section
            id="features"
            aria-labelledby="features-heading"
            className="scroll-mt-16 border-t border-line-subtle bg-page py-16 sm:py-20"
          >
            <Container size="default">
              <SectionHeading
                id="features-heading"
                eyebrow="Why fast-ui-react"
                title="Designed for production business apps"
                description="Sensible defaults from Base UI, strict token discipline in Tailwind CSS 4, and zero hidden copy — so teams ship consistent interfaces faster."
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map((feature) => (
                  <Card key={feature.title} padding="medium" className="h-full justify-between shadow-card">
                    <div className="flex flex-col gap-3">
                      <IconTile icon={feature.icon} tone={feature.tone} size="medium" />
                      <h3 className="text-h4 text-fg">{feature.title}</h3>
                      <p className="text-body-sm text-fg-secondary">{feature.description}</p>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={storyUrl(feature.docsId)}
                        className="inline-flex items-center gap-1 text-caption font-semibold"
                      >
                        {feature.linkText}
                        <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </Container>
          </section>

          {/* Quick Start & Modular Entries */}
          <section
            id="quick-start"
            aria-labelledby="quick-start-heading"
            className="scroll-mt-16 border-t border-line-subtle bg-canvas py-16 sm:py-20"
          >
            <Container size="default">
              <SectionHeading
                id="quick-start-heading"
                eyebrow="Quick Start & Architecture"
                title="Three lines to start, modular entries to scale"
                description="Drop in the prebuilt stylesheet if you don't use Tailwind, or wire foundation.css directly into your Tailwind CSS 4 pipeline."
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Code snippets */}
                <Card padding="large" className="min-w-0 shadow-card lg:col-span-6">
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={<Code2 />} tone="brand" size="small" />
                    <h3 className="text-body font-semibold text-fg">Setup Examples</h3>
                  </div>

                  <Tabs
                    aria-label="Setup code examples"
                    className="overflow-x-auto"
                    value={codeTab}
                    onValueChange={setCodeTab}
                    items={[
                      { value: "quick-start", label: "Quick Start" },
                      { value: "theming", label: "Runtime Theme" },
                      { value: "tailwind", label: "Next.js + Tailwind 4" },
                    ]}
                    panelClassName="pt-3.5"
                  >
                    {codeTab === "quick-start" ? (
                      <CodeSnippet code={CODE_QUICK_START} language="tsx" labels={COPY_LABELS} />
                    ) : null}
                    {codeTab === "theming" ? (
                      <CodeSnippet code={CODE_THEMING} language="tsx" labels={COPY_LABELS} />
                    ) : null}
                    {codeTab === "tailwind" ? (
                      <CodeSnippet code={CODE_NEXTJS_TAILWIND} language="css" labels={COPY_LABELS} />
                    ) : null}
                  </Tabs>
                </Card>

                {/* Right: Package entries table */}
                <Card padding="large" className="min-w-0 shadow-card lg:col-span-6">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <IconTile icon={<Layers />} tone="info" size="small" />
                      <h3 className="text-body font-semibold text-fg">Package Entries &amp; Stylesheets</h3>
                    </div>
                    <Tag tone="neutral" size="small">
                      ESM only
                    </Tag>
                  </div>

                  <div className="overflow-x-auto rounded-md border border-line">
                    <table className="w-full border-collapse text-start text-caption">
                      <thead>
                        <tr className="border-b border-line bg-muted text-fg-body">
                          <th scope="col" className="px-3.5 py-2.5 font-semibold">
                            Import
                          </th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold">
                            Includes
                          </th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold">
                            Optional peers
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line-subtle bg-surface">
                        {PACKAGE_ENTRIES.map((entry) => (
                          <tr key={entry.importPath} className="transition-colors hover:bg-surface-hover">
                            <td className="px-3.5 py-2.5 align-top font-mono text-tiny font-semibold whitespace-nowrap text-primary-text">
                              <Link href={storyUrl(entry.guideId)}>{entry.importPath}</Link>
                            </td>
                            <td className="px-3.5 py-2.5 align-top text-fg-body">{entry.content}</td>
                            <td className="px-3.5 py-2.5 align-top font-mono text-tiny text-fg-secondary">
                              {entry.peers}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            </Container>
          </section>

          {/* 182 Components Catalogue */}
          <section
            id="components"
            aria-labelledby="components-heading"
            className="scroll-mt-16 border-t border-line-subtle bg-page py-16 sm:py-20"
          >
            <Container size="default">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex max-w-2xl flex-col gap-2">
                  <span className="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    Complete Component Library
                  </span>
                  <h2 id="components-heading" className="text-h2 text-fg">
                    182 components, patterns &amp; guides
                  </h2>
                  <p className="text-body-lg text-fg-secondary">
                    Jump straight to any component&apos;s interactive Storybook page with live props controls, keyboard
                    specs, and copyable code.
                  </p>
                </div>
                <a href={STORYBOOK_URL} className={SECONDARY_LINK_CLS}>
                  Browse all in Storybook
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </a>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {COMPONENT_CATEGORIES.map((category) => (
                  <Card key={category.id} padding="medium" className="h-full justify-between shadow-card">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-h4 text-fg">{category.title}</h3>
                        <Tag tone="brand" size="small">
                          {category.countLabel}
                        </Tag>
                      </div>
                      <p className="text-caption text-fg-secondary">{category.summary}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {category.items.map((item) => (
                          <a
                            key={item.docsId}
                            href={storyUrl(item.docsId)}
                            className="inline-flex items-center rounded-sm border border-line bg-faint px-2 py-1 font-mono text-tiny text-fg-body no-underline transition-colors hover:border-primary hover:bg-primary-light hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                          >
                            {item.name}
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-line-subtle pt-3">
                      <Link
                        href={storyUrl(category.guideId)}
                        className="inline-flex items-center gap-1 text-caption font-semibold"
                      >
                        Read guide in Storybook
                        <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </Container>
          </section>

          {/* AI Coding Assistants: MCP Server + llms.txt */}
          <section
            id="ai"
            aria-labelledby="ai-heading"
            className="scroll-mt-16 border-t border-line-subtle bg-canvas py-16 sm:py-20"
          >
            <Container size="default">
              <SectionHeading
                id="ai-heading"
                eyebrow="AI-Native Documentation"
                title="Built for Claude Code, Cursor, Copilot & Windsurf"
                description="Keep coding assistants grounded in exact props, tokens, and tested stories — generated straight from the TypeScript compiler so docs never drift."
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card padding="large" className="min-w-0 shadow-card lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <IconTile icon={<Terminal />} tone="brand" size="small" />
                      <h3 className="text-body font-semibold text-fg">One-Command MCP Setup</h3>
                    </div>
                    <a
                      href={MCP_NPM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-tiny font-semibold text-primary-text no-underline hover:underline"
                    >
                      @primecoderin/fast-ui-react-mcp
                      <ArrowUpRight aria-hidden="true" className="size-3" />
                    </a>
                  </div>

                  <Tabs
                    aria-label="MCP client setup instructions"
                    className="overflow-x-auto"
                    value={aiTab}
                    onValueChange={setAiTab}
                    items={[
                      { value: "claude", label: "Claude Code" },
                      { value: "cursor", label: "Cursor / Windsurf" },
                      { value: "vscode", label: "VS Code" },
                      { value: "llms", label: "llms.txt" },
                    ]}
                    panelClassName="pt-3.5"
                  >
                    {aiTab === "claude" ? (
                      <CodeSnippet code={CODE_MCP_CLAUDE} language="bash" labels={COPY_LABELS} />
                    ) : null}
                    {aiTab === "cursor" ? (
                      <CodeSnippet code={CODE_MCP_CURSOR} language="json" labels={COPY_LABELS} />
                    ) : null}
                    {aiTab === "vscode" ? (
                      <CodeSnippet code={CODE_MCP_VSCODE} language="json" labels={COPY_LABELS} />
                    ) : null}
                    {aiTab === "llms" ? (
                      <CodeSnippet code={CODE_LLMS_TXT} language="text" labels={COPY_LABELS} />
                    ) : null}
                  </Tabs>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-caption">
                    <Link href="./llms.txt" underline="always">
                      Open llms.txt
                    </Link>
                    <Link href="./llms-full.txt" underline="always">
                      Open llms-full.txt
                    </Link>
                    <Link href="./docs/components.md" underline="always">
                      Components reference (MD)
                    </Link>
                    <Link href={storyUrl("guides-ai-assistants--docs")} underline="always">
                      AI assistants guide
                    </Link>
                  </div>
                </Card>

                <Card padding="large" className="min-w-0 shadow-card lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={<Cpu />} tone="reserved" size="small" />
                    <div>
                      <h3 className="text-body font-semibold text-fg">Read-Only Offline MCP Tools</h3>
                      <p className="text-caption text-fg-secondary">Zero API keys, runs locally via npx.</p>
                    </div>
                  </div>

                  <ul className="flex flex-col divide-y divide-line-subtle">
                    {MCP_TOOLS.map((tool) => (
                      <li key={tool.name} className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0">
                        <code className="font-mono text-caption font-semibold text-primary-text">{tool.name}</code>
                        <span className="text-caption text-fg-secondary">{tool.desc}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </Container>
          </section>

          {/* Fit, Comparison & Browser Support */}
          <section aria-labelledby="compare-heading" className="border-t border-line-subtle bg-page py-16 sm:py-20">
            <Container size="default">
              <SectionHeading
                id="compare-heading"
                eyebrow="Honest Trade-Offs"
                title="Who it's for & how it compares"
                description="Clear boundaries help you pick the right tool before installing."
              />

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Card padding="large" className="shadow-card">
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={<CheckCircle2 />} tone="success" size="small" />
                    <h3 className="text-h4 text-fg">Great fit for</h3>
                  </div>
                  <ul className="flex flex-col gap-2.5 text-body-sm text-fg-body">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                      <span>
                        <strong>Business applications</strong> — dashboards, admin panels, and back offices with rich
                        forms, tables, pickers, dialogs, and charts.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                      <span>
                        <strong>Multi-tenant &amp; white-label products</strong> — change brand colours, fonts, and
                        radii at runtime with a single <code className="font-mono text-caption">createTheme()</code>{" "}
                        call.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                      <span>
                        <strong>Global &amp; RTL apps</strong> — zero hard-coded strings and every component verified in
                        right-to-left mode.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-solid" />
                      <span>
                        <strong>Teams with or without Tailwind</strong> — use{" "}
                        <code className="font-mono text-caption">styles.css</code> standalone or{" "}
                        <code className="font-mono text-caption">foundation.css</code> in Tailwind 4.
                      </span>
                    </li>
                  </ul>
                </Card>

                <Card padding="large" className="shadow-card">
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={<ShieldCheck />} tone="neutral" size="small" />
                    <h3 className="text-h4 text-fg">Not a fit for &amp; browser floor</h3>
                  </div>
                  <ul className="flex flex-col gap-2.5 text-body-sm text-fg-body">
                    <li className="flex items-start gap-2">
                      <XCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                      <span>
                        <strong>Non-React stacks</strong> — built exclusively for React 19 (not Vue, Svelte, or
                        Angular).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                      <span>
                        <strong>Copy-paste source ownership</strong> — ships as a versioned npm package rather than
                        scaffolding source into your repo.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-tertiary" />
                      <span>
                        <strong>Enterprise spreadsheet grids or schedulers today</strong> — tracked on the{" "}
                        <Link
                          href={`${GITHUB_URL}/blob/master/ROADMAP.md`}
                          target="_blank"
                          rel="noopener noreferrer"
                          underline="always"
                        >
                          roadmap
                        </Link>
                        .
                      </span>
                    </li>
                  </ul>
                  <div className="mt-auto rounded-md border border-line-subtle bg-faint px-3.5 py-2.5 text-caption text-fg-secondary">
                    <strong className="text-fg">Browser support:</strong> Chrome 111+, Edge, Safari 16.4+, and Firefox
                    128+ (Tailwind CSS 4 baseline). Automated browser &amp; axe suites run in Chromium.
                  </div>
                </Card>
              </div>

              {/* Comparison Table */}
              <Card padding="none" className="mt-6 shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-start text-body-sm">
                    <thead>
                      <tr className="border-b border-line bg-muted text-fg-body">
                        <th scope="col" className="w-48 px-5 py-3.5 font-semibold">
                          Compared to
                        </th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">
                          How fast-ui-react differs
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle bg-surface">
                      {COMPARISONS.map((row) => (
                        <tr key={row.library} className="transition-colors hover:bg-surface-hover">
                          <td className="px-5 py-3.5 align-top font-semibold whitespace-nowrap text-fg">
                            {row.library}
                          </td>
                          <td className="px-5 py-3.5 align-top text-fg-secondary">{row.difference}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </Container>
          </section>

          {/* Bottom CTA Banner */}
          <section className="border-t border-line-subtle bg-canvas py-16">
            <Container size="default">
              <div className="overflow-hidden rounded-xl bg-linear-to-br from-hero-from via-hero-via to-hero-to p-8 text-white shadow-lg sm:p-12">
                <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-pill bg-white/12 px-3 py-1 text-caption font-semibold text-white">
                      <Sparkles aria-hidden="true" className="size-3.5" />
                      Interactive Documentation
                    </div>
                    <h2 className="text-h2 text-white">Ready to explore every component in action?</h2>
                    <p className="mt-2 text-body-lg text-white/85">
                      Inspect all 182 components and 22 guides in Storybook — toggle light, dark, and RTL right in the
                      toolbar.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a href={STORYBOOK_URL} className={PRIMARY_LINK_CLS}>
                      Open Storybook
                      <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </a>
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10.5 shrink-0 items-center justify-center gap-2 rounded-md border border-white/30 bg-white/10 px-4 text-body-sm font-semibold text-white no-underline transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                    >
                      Star on GitHub
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  </div>
                </div>
              </div>
            </Container>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-line bg-surface py-10">
          <Container size="default" className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <BrandMark />
              <div>
                <div className="text-body-sm font-bold text-fg">{PACKAGE_NAME}</div>
                <div className="text-caption text-fg-tertiary">
                  MIT License · Bundled Inter font under SIL OFL · v{PACKAGE_VERSION}
                </div>
              </div>
            </div>

            <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-caption">
              <Link href={STORYBOOK_URL}>Storybook</Link>
              <Link href={storyUrl("guides-getting-started--docs")}>Guides</Link>
              <Link href="./llms.txt">llms.txt</Link>
              <Link href={NPM_URL} target="_blank" rel="noopener noreferrer">
                npm
              </Link>
              <Link href={MCP_NPM_URL} target="_blank" rel="noopener noreferrer">
                MCP Server
              </Link>
              <Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                GitHub
              </Link>
              <Link href={`${GITHUB_URL}/blob/master/CHANGELOG.md`} target="_blank" rel="noopener noreferrer">
                Changelog
              </Link>
              <Link href={`${GITHUB_URL}/blob/master/ROADMAP.md`} target="_blank" rel="noopener noreferrer">
                Roadmap
              </Link>
            </nav>
          </Container>
        </footer>
      </div>
    </DesignSystemProvider>
  );
}
