// Copies the foundation's CSS files, unprocessed, into dist/ for apps that run their own Tailwind 4:
// `foundation.css` is the entry the package exports, and it imports the other four by relative path. Also copies
// the font files (`fonts/`), which both `styles.css` and `fonts.css` point to as `./fonts/...`.
import { copyFileSync, cpSync } from "node:fs";
import path from "node:path";

const SOURCE_DIRECTORY = path.join(import.meta.dirname, "..", "src", "styles");
const OUTPUT_DIRECTORY = path.join(import.meta.dirname, "..", "dist");
const FOUNDATION_FILES = ["foundation.css", "fonts.css", "tokens.css", "theme.css", "global.css"];

for (const fileName of FOUNDATION_FILES) {
  copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(OUTPUT_DIRECTORY, fileName));
}

cpSync(path.join(SOURCE_DIRECTORY, "fonts"), path.join(OUTPUT_DIRECTORY, "fonts"), { recursive: true });
