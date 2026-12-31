// Finalizes the combined GitHub Pages output in site-dist/:
// copies llms.txt, llms-full.txt, CHANGELOG.md, LICENSE, and docs/ to the site root,
// generates sitemap.xml covering every deployed page and Markdown guide, and verifies all links and artifacts.
import { copyFileSync, cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const OUT = path.join(ROOT, "site-dist");
const PKG = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
const BASE_URL = PKG.homepage.endsWith("/") ? PKG.homepage : `${PKG.homepage}/`;

for (const file of ["llms.txt", "llms-full.txt", "SKILL.md", "CHANGELOG.md", "LICENSE"]) {
  copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

cpSync(path.join(ROOT, "docs"), path.join(OUT, "docs"), { recursive: true });

// Generate sitemap.xml from the actual deployed pages and Markdown docs so it never drifts.
const lastmod = new Date().toISOString().slice(0, 10);
const docFiles = readdirSync(path.join(OUT, "docs"))
  .filter((name) => name.endsWith(".md"))
  .toSorted((a, b) => a.localeCompare(b));

const sitemapEntries = [
  { loc: BASE_URL, changefreq: "weekly", priority: "1.0" },
  { loc: `${BASE_URL}playground/`, changefreq: "weekly", priority: "0.95" },
  { loc: `${BASE_URL}storybook/`, changefreq: "weekly", priority: "0.9" },
  { loc: `${BASE_URL}SKILL.md`, changefreq: "weekly", priority: "0.85" },
  { loc: `${BASE_URL}llms.txt`, changefreq: "weekly", priority: "0.8" },
  { loc: `${BASE_URL}llms-full.txt`, changefreq: "weekly", priority: "0.7" },
  { loc: `${BASE_URL}docs/components.md`, changefreq: "weekly", priority: "0.8" },
  ...docFiles
    .filter((name) => name !== "components.md")
    .map((name) => ({ loc: `${BASE_URL}docs/${name}`, changefreq: "monthly", priority: "0.7" })),
  { loc: `${BASE_URL}CHANGELOG.md`, changefreq: "weekly", priority: "0.5" },
];

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.flatMap(({ loc, changefreq, priority }) => [
    "  <url>",
    `    <loc>${loc}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ]),
  "</urlset>",
  "",
].join("\n");

writeFileSync(path.join(OUT, "sitemap.xml"), sitemapXml, "utf8");

const required = [
  "index.html",
  "playground/index.html",
  "robots.txt",
  "sitemap.xml",
  "og-image.png",
  "SKILL.md",
  "llms.txt",
  "llms-full.txt",
  "CHANGELOG.md",
  "docs/components.md",
  "storybook/index.html",
];
for (const file of required) {
  if (!existsSync(path.join(OUT, file))) {
    console.error(`Missing expected GitHub Pages artifact: site-dist/${file}`);
    process.exit(1);
  }
}

for (const htmlFile of ["index.html", "playground/index.html"]) {
  const html = readFileSync(path.join(OUT, htmlFile), "utf8");
  if (html.includes('<div id="root"></div>')) {
    console.error(`site-dist/${htmlFile} was not pre-rendered (empty #root found).`);
    process.exit(1);
  }
}

// Verify every relative link inside hosted llms.txt resolves inside site-dist/.
const llmsTxt = readFileSync(path.join(OUT, "llms.txt"), "utf8");
const brokenLinks = [];
for (const match of llmsTxt.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
  const target = match[1] ?? "";
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
  const [relative = ""] = target.split("#");
  if (relative !== "" && !existsSync(path.join(OUT, relative))) {
    brokenLinks.push(target);
  }
}
if (brokenLinks.length > 0) {
  console.error(`Hosted llms.txt contains unresolved relative links in site-dist/: ${brokenLinks.join(", ")}`);
  process.exit(1);
}

console.log(
  `GitHub Pages bundle ready in site-dist/ (${required.length} verified entries, ${docFiles.length} docs, ${sitemapEntries.length} sitemap URLs).`,
);
