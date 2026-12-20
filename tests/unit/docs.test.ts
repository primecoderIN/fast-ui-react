// The Markdown documentation: the generated files are current, every component is documented, every relative link
// and anchor resolves, and the package ships what the docs say it ships. Needs mcp/catalog.json (`npm run mcp:build`,
// which `npm test` and `npm run test:unit` run first).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.join(import.meta.dirname, "..", "..");
const read = (file: string): string => readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

interface Catalog {
  exports: { name: string; kind: string }[];
}
const catalog = JSON.parse(read("mcp/catalog.json")) as Catalog;

const DOCS = readdirSync(path.join(ROOT, "docs")).filter((name) => name.endsWith(".md"));
const MARKDOWN = [
  "README.md",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  "llms.txt",
  "mcp/README.md",
  ...DOCS.map((name) => `docs/${name}`),
];

/** The text outside code fences, which is where links live. */
const withoutFences = (markdown: string): string => markdown.replace(/^```[\s\S]*?^```/gm, "");

/** GitHub's anchor for a heading: lower case, punctuation dropped, spaces to hyphens. */
const anchorOf = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

const anchorsOf = (markdown: string): Set<string> =>
  new Set([...withoutFences(markdown).matchAll(/^#{1,6} (.+)$/gm)].map((match) => anchorOf(match[1] ?? "")));

describe("generated documentation", () => {
  it("is up to date (run `npm run docs`)", () => {
    expect(() =>
      execFileSync(process.execPath, ["scripts/generate-docs.mjs", "--check"], { cwd: ROOT, stdio: "pipe" }),
    ).not.toThrow();
  });

  it("documents every component in docs/components.md", () => {
    const reference = read("docs/components.md");
    const missing = catalog.exports
      .filter((e) => e.kind === "component" && !reference.includes(`#### ${e.name}\n`))
      .map((e) => e.name);
    expect(missing).toEqual([]);
  });

  it("gives every component a description", () => {
    expect(read("docs/components.md")).not.toContain("No description yet");
  });

  it("lists every guide in llms.txt", () => {
    const index = read("llms.txt");
    const unlisted = DOCS.filter((name) => name !== "components.md" && !index.includes(`docs/${name}`));
    expect(unlisted).toEqual([]);
  });
});

const anchorCache = new Map<string, Set<string>>();
const anchorsOfFile = (resolved: string): Set<string> => {
  const cached = anchorCache.get(resolved);
  if (cached) return cached;
  const computed = anchorsOf(readFileSync(resolved, "utf8").replace(/\r\n/g, "\n"));
  anchorCache.set(resolved, computed);
  return computed;
};

describe("links", () => {
  for (const file of MARKDOWN) {
    it(`${file}: every relative link and anchor resolves`, () => {
      const markdown = read(file);
      const broken: string[] = [];
      for (const match of withoutFences(markdown).matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
        const target = match[1] ?? "";
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
        const [relative = "", anchor] = target.split("#");
        const resolved =
          relative === "" ? path.join(ROOT, file) : path.resolve(path.dirname(path.join(ROOT, file)), relative);
        if (!existsSync(resolved)) {
          broken.push(target);
          continue;
        }
        if (anchor && resolved.endsWith(".md") && !anchorsOfFile(resolved).has(anchor)) {
          broken.push(target);
        }
      }
      expect(broken).toEqual([]);
    });
  }
});

describe("guides in the package", () => {
  // docs/ ships in the npm package; a relative link from it to a file that does not ship breaks in node_modules.
  // Such a file is linked on GitHub instead (an absolute URL).
  const pkg = JSON.parse(read("package.json")) as { files: string[] };
  const shipped = [...pkg.files, "README.md", "LICENSE", "package.json"];

  for (const name of DOCS) {
    it(`docs/${name}: links only to files the package ships`, () => {
      const outside = [...withoutFences(read(`docs/${name}`)).matchAll(/\[[^\]]*\]\(([^)\s#]+)/g)]
        .map((match) => match[1] ?? "")
        .filter((target) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target))
        .map((target) => path.posix.normalize(`docs/${target}`))
        .filter((file) => !shipped.some((entry) => file === entry || file.startsWith(`${entry}/`)));
      expect(outside).toEqual([]);
    });
  }
});

describe("guides in Storybook", () => {
  // Every guide has a page under Guides that renders its Markdown. The others are generated from Storybook pages (testing,
  // design principles) or are the component reference, which Storybook shows as the component pages.
  const NO_PAGE = new Set(["components.md", "testing.md", "design-principles.md"]);
  const guides = DOCS.filter((name) => !NO_PAGE.has(name)).map((name) => name.replace(/.md$/, ""));
  const sort = read(".storybook/preview.tsx");

  for (const guide of guides) {
    it(`${guide}: has a page, titled as the guide is, in the sidebar order`, () => {
      const title = /^# (.+)$/m.exec(read(`docs/${guide}.md`))?.[1] ?? "";
      const page = read(`stories/guides/${guide}.mdx`);
      expect(page).toContain(`import source from "../../docs/${guide}.md?raw";`);
      expect(page).toContain(`<Meta title="Guides/${title}" id="guides-${guide}" />`);
      expect(sort).toContain(JSON.stringify(title));
    });
  }

  it("has no page for a guide that is gone", () => {
    const pages = readdirSync(path.join(ROOT, "stories", "guides")).map((name) => name.replace(/.mdx$/, ""));
    expect(pages.toSorted()).toEqual(guides.toSorted());
  });
});

describe("package metadata", () => {
  const pkg = JSON.parse(read("package.json")) as Record<string, unknown> & { files: string[] };

  it("is MIT licensed, and the licence file says so", () => {
    expect(pkg.license).toBe("MIT");
    expect(read("LICENSE")).toMatch(/^MIT License/);
    expect(read("mcp/LICENSE")).toBe(read("LICENSE"));
    expect((JSON.parse(read("mcp/package.json")) as { license: string }).license).toBe("MIT");
  });

  it("has the metadata npm shows", () => {
    for (const field of ["repository", "bugs", "homepage", "keywords"]) expect(pkg[field], field).toBeTruthy();
    expect((pkg["publishConfig"] as { access?: string } | undefined)?.access).toBe("public");
    const mcpPkg = JSON.parse(read("mcp/package.json")) as { publishConfig?: { access?: string } };
    expect(mcpPkg.publishConfig?.access).toBe("public");
  });

  it("ships the documentation", () => {
    for (const file of ["dist", "docs", "CHANGELOG.md", "llms.txt", "llms-full.txt"])
      expect(pkg.files, file).toContain(file);
    for (const file of ["CHANGELOG.md", "llms.txt", "llms-full.txt", "CONTRIBUTING.md", "LICENSE"]) {
      expect(existsSync(path.join(ROOT, file)), file).toBe(true);
    }
  });
});
