// Pre-renders site/entry-server.tsx to static HTML and injects it into site-dist/index.html
// and site-dist/playground/index.html so crawlers and visitors receive full HTML immediately.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const ROOT = path.join(import.meta.dirname, "..");
const SITE_DIST = path.join(ROOT, "site-dist");
const SSR_DIR = path.join(SITE_DIST, ".ssr");
const ROOT_PLACEHOLDER = '<div id="root"></div>';

const PAGES = [
  { file: path.join(SITE_DIST, "index.html"), exportName: "render", label: "site-dist/index.html" },
  {
    file: path.join(SITE_DIST, "playground", "index.html"),
    exportName: "renderPlayground",
    label: "site-dist/playground/index.html",
  },
];

for (const page of PAGES) {
  if (!existsSync(page.file)) {
    console.error(`Missing ${page.label}. Run the client Vite build before prerendering.`);
    process.exit(1);
  }
}

try {
  await build({
    configFile: path.join(ROOT, "vite.site.config.mjs"),
    logLevel: "warn",
    build: {
      ssr: path.join(ROOT, "site", "entry-server.tsx"),
      outDir: SSR_DIR,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: {
        output: {
          entryFileNames: "entry-server.mjs",
        },
      },
    },
  });

  const serverEntryUrl = pathToFileURL(path.join(SSR_DIR, "entry-server.mjs")).href;
  const serverModule = await import(serverEntryUrl);

  for (const page of PAGES) {
    const errors = [];
    const originalError = console.error;
    console.error = (...args) => {
      errors.push(args.map(String).join(" "));
      originalError(...args);
    };

    let appHtml = "";
    try {
      appHtml = serverModule[page.exportName]();
    } finally {
      console.error = originalError;
    }

    if (errors.length > 0) {
      console.error(`Prerender of ${page.label} logged ${errors.length} error(s):\n${errors.join("\n")}`);
      process.exit(1);
    }

    if (!appHtml.includes("<main") || !appHtml.includes("<h1")) {
      console.error(`Prerendered HTML for ${page.label} is missing expected landmarks (<main>, <h1>).`);
      process.exit(1);
    }

    const template = readFileSync(page.file, "utf8");
    if (!template.includes(ROOT_PLACEHOLDER)) {
      console.error(`Could not find ${ROOT_PLACEHOLDER} in ${page.label}.`);
      process.exit(1);
    }

    const rendered = template.replace(ROOT_PLACEHOLDER, `<div id="root">${appHtml}</div>`);
    writeFileSync(page.file, rendered, "utf8");
    console.log(`Pre-rendered ${page.label} (${appHtml.length.toLocaleString("en-US")} chars of static HTML).`);
  }
} finally {
  rmSync(SSR_DIR, { recursive: true, force: true });
}
