// Pre-renders site/entry-server.tsx to static HTML and injects it into site-dist/index.html
// so search engines and AI crawlers that do not execute JavaScript receive the full landing page content.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const ROOT = path.join(import.meta.dirname, "..");
const SITE_DIST = path.join(ROOT, "site-dist");
const SSR_DIR = path.join(SITE_DIST, ".ssr");
const INDEX_HTML = path.join(SITE_DIST, "index.html");
const ROOT_PLACEHOLDER = '<div id="root"></div>';

if (!existsSync(INDEX_HTML)) {
  console.error("Missing site-dist/index.html. Run the client Vite build before prerendering.");
  process.exit(1);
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
  const { render } = await import(serverEntryUrl);

  const errors = [];
  const originalError = console.error;
  console.error = (...args) => {
    errors.push(args.map(String).join(" "));
    originalError(...args);
  };

  let appHtml = "";
  try {
    appHtml = render();
  } finally {
    console.error = originalError;
  }

  if (errors.length > 0) {
    console.error(`Prerender logged ${errors.length} error(s):\n${errors.join("\n")}`);
    process.exit(1);
  }

  if (!appHtml.includes("<main") || !appHtml.includes("<h1")) {
    console.error("Prerendered HTML is missing expected landmarks (<main>, <h1>).");
    process.exit(1);
  }

  const template = readFileSync(INDEX_HTML, "utf8");
  if (!template.includes(ROOT_PLACEHOLDER)) {
    console.error(`Could not find ${ROOT_PLACEHOLDER} in site-dist/index.html.`);
    process.exit(1);
  }

  const rendered = template.replace(ROOT_PLACEHOLDER, `<div id="root">${appHtml}</div>`);
  writeFileSync(INDEX_HTML, rendered, "utf8");
  console.log(`Pre-rendered site-dist/index.html (${appHtml.length.toLocaleString("en-US")} chars of static HTML).`);
} finally {
  rmSync(SSR_DIR, { recursive: true, force: true });
}
