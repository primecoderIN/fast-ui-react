// Copies the foundation's CSS files, unprocessed, into dist/ for apps that run their own Tailwind 4:
// `foundation.css` is the entry the package exports, and it imports the other three by relative path.
import { copyFileSync } from "node:fs";
import path from "node:path";

const SOURCE_DIRECTORY = path.join(import.meta.dirname, "..", "src", "styles");
const OUTPUT_DIRECTORY = path.join(import.meta.dirname, "..", "dist");
const FOUNDATION_FILES = ["foundation.css", "tokens.css", "theme.css", "global.css"];

for (const fileName of FOUNDATION_FILES) {
  copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(OUTPUT_DIRECTORY, fileName));
}
