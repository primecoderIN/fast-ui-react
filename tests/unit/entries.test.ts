// The package's five entries: the main one must never load an optional package (react-hook-form, recharts, TipTap:
// an app without them imports everything else from there), and each of the others is where its own live. Follows the relative imports from each entry file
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
      else
        packages.add(
          specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : (specifier.split("/")[0] ?? ""),
        );
    }
  };
  visit(path.join(SRC, entry));
  return packages;
};

describe("the package's entries", () => {
  const OPTIONAL = [
    "react-hook-form",
    "recharts",
    "@tiptap/react",
    "@tiptap/starter-kit",
    "@tiptap/core",
    "@tiptap/pm",
  ];

  it("keeps every optional package out of the main entry", () => {
    const packages = packagesReachedFrom("index.ts");
    for (const name of OPTIONAL) expect(packages, name).not.toContain(name);
    // The walk does follow the imports: the main entry's own dependencies are found.
    expect(packages).toContain("@base-ui/react");
    expect(packages).toContain("uqr");
  });

  it("loads react-hook-form from the forms entry, and nothing else that is optional", () => {
    const packages = packagesReachedFrom("forms.ts");
    expect(packages).toContain("react-hook-form");
    for (const name of OPTIONAL.filter((other) => other !== "react-hook-form"))
      expect(packages, name).not.toContain(name);
  });

  it("loads recharts from the charts entry, and nothing else that is optional", () => {
    const packages = packagesReachedFrom("charts.ts");
    expect(packages).toContain("recharts");
    for (const name of OPTIONAL.filter((other) => other !== "recharts")) expect(packages, name).not.toContain(name);
  });

  it("loads TipTap from the editor entry, and not react-hook-form or recharts", () => {
    const packages = packagesReachedFrom("editor.ts");
    expect(packages).toContain("@tiptap/react");
    expect(packages).toContain("@tiptap/starter-kit");
    expect(packages).not.toContain("react-hook-form");
    expect(packages).not.toContain("recharts");
  });

  it("loads both TipTap and react-hook-form from the editor-forms entry", () => {
    const packages = packagesReachedFrom("editor-forms.ts");
    expect(packages).toContain("@tiptap/react");
    expect(packages).toContain("react-hook-form");
  });

  it("keeps every optional package out of the hooks entry", () => {
    const packages = packagesReachedFrom("hooks.ts");
    for (const name of OPTIONAL) expect(packages, name).not.toContain(name);
    expect(packages).toContain("react");
  });
});
