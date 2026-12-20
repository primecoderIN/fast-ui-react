// Apps may compile with `exactOptionalPropertyTypes`, where `prop?: string` rejects an explicit `undefined` (the value a
// wrapper passes through when its own prop is unset). Every optional property in src/ is therefore declared
// `prop?: T | undefined`. Reads each file's syntax tree, so a multi-line or function type is checked like any other.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";

const SRC = path.join(import.meta.dirname, "..", "..", "src");

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return files(file);
    return /\.tsx?$/.test(name) ? [file] : [];
  });

/** Whether a type already admits `undefined` (or is `any` / `unknown`, which do). */
const admitsUndefined = (type: ts.TypeNode): boolean =>
  type.kind === ts.SyntaxKind.UndefinedKeyword ||
  type.kind === ts.SyntaxKind.AnyKeyword ||
  type.kind === ts.SyntaxKind.UnknownKeyword ||
  (ts.isUnionTypeNode(type) && type.types.some(admitsUndefined)) ||
  (ts.isParenthesizedTypeNode(type) && admitsUndefined(type.type));

it("declares every optional property `| undefined`", () => {
  const missing: string[] = [];
  for (const file of files(SRC)) {
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node): void => {
      if ((ts.isPropertySignature(node) || ts.isMethodSignature(node)) && node.questionToken) {
        const type = ts.isPropertySignature(node) ? node.type : undefined;
        if (!type || !admitsUndefined(type)) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          missing.push(`${path.relative(SRC, file)}:${String(line + 1)} ${node.name.getText(source)}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  expect(missing).toEqual([]);
}, 15_000);
