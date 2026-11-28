// Finalizes the combined GitHub Pages output in site-dist/:
// copies llms.txt and llms-full.txt to the site root and verifies both the landing page and Storybook exist.
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const OUT = path.join(ROOT, "site-dist");

for (const file of ["llms.txt", "llms-full.txt"]) {
  copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

const required = ["index.html", "robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "storybook/index.html"];
for (const file of required) {
  if (!existsSync(path.join(OUT, file))) {
    console.error(`Missing expected GitHub Pages artifact: site-dist/${file}`);
    process.exit(1);
  }
}

console.log(`GitHub Pages bundle ready in site-dist/ (${required.length} verified entries).`);
