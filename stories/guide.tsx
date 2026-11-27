// A guide in Storybook: the Markdown of docs/<name>.md rendered as a Docs page, so the guides read in the same place as
// the components and there is one copy of each. The Markdown's relative links are rewritten to work here: a link to
// another guide opens its page, a link to anything else in the repository opens it on GitHub.
import { useEffect, useRef } from "react";
import { Markdown } from "@storybook/addon-docs/blocks";
import pkg from "../package.json";

/** The files in docs/ without a page of their own under Guides: they are generated from Storybook pages, or are the
 * component reference, which Storybook shows as the Components and Patterns pages. The value is the id of the Docs page
 * that stands in for each. Every other file has one, as stories/guides/<name>.mdx (tests/unit/docs.test.ts checks). */
const PAGES: Record<string, string> = {
  "design-principles.md": "introduction--docs",
  "components.md": "introduction--docs",
  "testing.md": "testing--docs",
};

const repository = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");

/** Where a link in docs/ points when read in Storybook. An absolute link and an in-page anchor stay as written. */
export function guideLink(target: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return target;
  const url = new URL(target, "https://docs.invalid/docs/");
  const file = url.pathname.slice(1);
  if (/^docs\/[^/]+\.md$/.test(file)) {
    const name = file.slice("docs/".length);
    return `./?path=/docs/${PAGES[name] ?? `guides-${name.slice(0, -".md".length)}--docs`}${url.hash}`;
  }
  return `${repository}/blob/master/${file}${url.hash}`;
}

interface GuideProps {
  /** The guide's Markdown: `import source from "../../docs/<name>.md?raw"`. */
  source: string;
}

/** The guide's Markdown as a page. Code fences are left as written; only the links outside them change. */
export function Guide({ source }: GuideProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const text = source
    .split(/(^```[\s\S]*?^```)/gm)
    .map((part, index) =>
      index % 2 === 1 ? part : part.replace(/\]\(([^)\s]+)\)/g, (_, target: string) => `](${guideLink(target)})`),
    )
    .join("");

  // External links inside Storybook's preview iframe would otherwise load in the iframe (which sites like GitHub
  // block via X-Frame-Options). Open them in a new tab instead without overriding Markdown's own code/heading blocks.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    for (const anchor of container.querySelectorAll<HTMLAnchorElement>('a[href^="http://"], a[href^="https://"]')) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
  }, [text]);

  return (
    <div ref={containerRef}>
      <Markdown>{text}</Markdown>
    </div>
  );
}
