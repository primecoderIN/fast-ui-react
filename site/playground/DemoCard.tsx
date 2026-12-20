import { createContext, useContext, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Card, Tag } from "@/design-system";

const FilterContext = createContext("");

export const PlaygroundFilterProvider = FilterContext.Provider;

export const usePlaygroundQuery = () => useContext(FilterContext);

export const matchesQuery = (query: string, texts: readonly string[]): boolean => {
  const q = query.trim().toLowerCase();
  if (q === "") return true;
  return texts.some((text) => text.toLowerCase().includes(q));
};

export interface DemoCardProps {
  title: string;
  description?: string | undefined;
  components: readonly string[];
  entry?: "main" | "/forms" | "/charts" | "/editor" | "/editor-forms" | "/hooks" | undefined;
  docsId?: string | undefined;
  span?: 1 | 2 | undefined;
  children: ReactNode;
}

const ENTRY_TONE = {
  main: "neutral",
  "/forms": "brand",
  "/charts": "brand",
  "/editor": "brand",
  "/editor-forms": "brand",
  "/hooks": "brand",
} as const;

export function DemoCard({
  title,
  description,
  components,
  entry = "main",
  docsId,
  span = 1,
  children,
}: DemoCardProps) {
  const query = usePlaygroundQuery();
  if (!matchesQuery(query, [title, description ?? "", entry, ...components])) {
    return null;
  }

  return (
    <Card
      padding="large"
      className={span === 2 ? "min-w-0 gap-4 shadow-card xl:col-span-2" : "min-w-0 gap-4 shadow-card"}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line-subtle pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 text-body font-semibold text-fg">{title}</h3>
            <Tag tone={ENTRY_TONE[entry]} size="small">
              {entry === "main" ? "@primecoderin/fast-ui-react" : entry}
            </Tag>
          </div>
          {description ? <p className="m-0 mt-1 text-caption text-fg-secondary">{description}</p> : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {components.map((name) => (
              <code
                key={name}
                className="rounded-sm border border-line-subtle bg-faint px-1.5 py-0.5 font-mono text-micro text-fg-body"
              >
                {name}
              </code>
            ))}
          </div>
        </div>
        {docsId ? (
          <a
            href={`../storybook/?path=/docs/${docsId}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-1 text-caption font-semibold text-primary-text no-underline transition-colors hover:bg-primary-light hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            Docs
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        ) : null}
      </div>
      <div className="min-w-0">{children}</div>
    </Card>
  );
}
