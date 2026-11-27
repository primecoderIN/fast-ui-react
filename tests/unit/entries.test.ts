// The package's two entries: the main one must never load react-hook-form (an app without it imports the plain
// fields from there), and the forms entry is where it lives. Follows the relative imports from each entry file
// through src/, the way a bundler would.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.join(import.meta.dirname, "..", "..", "src");

/** A relative import resolved to its file: `./Button` is `Button.tsx`, `Button.ts` or `Button/index.ts`. */
const resolve = (from: string, specifier: string): string => {
  const base = path.resolve(path.dirname(from), specifier);
  const file = [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find((candidate) => existsSync(candidate));
  if (!file) throw new Error(`Cannot resolve ${specifier} from ${from}`);
  return file;
};

/** Every package (not relative path) a module and the modules it imports reach, type-only imports excluded. */
const packagesReachedFrom = (entry: string): Set<string> => {
  const packages = new Set<string>();
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    // `import x from "y"`, `import { x } from "y"`, `export { x } from "y"`, `import "y"`; not `import type`.
    for (const match of source.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)) {
      const specifier = match[1] ?? "";
      if (specifier.startsWith(".")) visit(resolve(file, specifier));
      else packages.add(specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : specifier.split("/")[0] ?? "");
    }
  };
  visit(path.join(SRC, entry));
  return packages;
};

describe("the package's entries", () => {
  it("keeps react-hook-form out of the main entry", () => {
    const packages = packagesReachedFrom("index.ts");
    expect(packages).not.toContain("react-hook-form");
    // The walk does follow the imports: the main entry's own dependencies are found.
    expect(packages).toContain("@base-ui/react");
  });

  it("loads react-hook-form from the forms entry", () => {
    expect(packagesReachedFrom("forms.ts")).toContain("react-hook-form");
  });
});
