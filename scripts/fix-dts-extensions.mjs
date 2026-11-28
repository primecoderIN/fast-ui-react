// Appends explicit `.js` extensions to relative specifiers in the emitted `dist/**/*.d.ts` files.
// `src/` compiles under `"moduleResolution": "bundler"` (extensionless imports), while the package is
// `"type": "module"`; consumers using `"moduleResolution": "node16"` or `"nodenext"` require explicit `.js`
// extensions inside declaration files.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const DIST = path.join(import.meta.dirname, "..", "dist");

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith(".d.ts") ? [full] : [];
  });

const withJsExtension = (file, specifier) => {
  if (!specifier.startsWith(".") || /\.(?:[cm]?js|json|css)$/.test(specifier)) return specifier;
  const resolved = path.resolve(path.dirname(file), specifier);
  if (existsSync(`${resolved}.d.ts`)) return `${specifier}.js`;
  if (existsSync(path.join(resolved, "index.d.ts"))) return `${specifier}/index.js`;
  throw new Error(`Cannot resolve declaration import "${specifier}" from ${path.relative(DIST, file)}`);
};

let updatedFiles = 0;
for (const file of walk(DIST)) {
  const source = readFileSync(file, "utf8");
  const next = source
    .replace(
      /(\bfrom\s+)(["'])(\.[^"']+)\2/g,
      (_, prefix, quote, spec) => `${prefix}${quote}${withJsExtension(file, spec)}${quote}`,
    )
    .replace(
      /(\bimport\s*\(\s*)(["'])(\.[^"']+)\2(\s*\))/g,
      (_, prefix, quote, spec, suffix) => `${prefix}${quote}${withJsExtension(file, spec)}${quote}${suffix}`,
    );
  if (next !== source) {
    writeFileSync(file, next);
    updatedFiles += 1;
  }
}

console.log(`fix-dts-extensions: updated ${String(updatedFiles)} declaration files`);
