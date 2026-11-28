// Every story rendered to HTML in Node, as a server does: nothing may throw or log an error, and nothing may touch
// `window` or `document` during render. The clock is set 14 hours ahead of UTC (the browser in hydrate.test.tsx runs
// 12 hours behind), so output that depends on today's date differs between the two and fails hydration.
// `npm run test:ssr` runs this, then the hydration test, which reads the HTML written here.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { allStories, SERVER_HTML_FILE } from "./stories";

process.env["TZ"] = "Pacific/Kiritimati";

it("renders every story on the server", () => {
  const html: Record<string, string> = {};
  const problems: string[] = [];
  const original = console.error;
  let current = "";
  console.error = (...args: unknown[]) =>
    problems.push(`${current}: console.error ${args.map(String).join(" ").slice(0, 300)}`);
  try {
    for (const { key, Story } of allStories) {
      current = key;
      try {
        html[key] = renderToString(<Story />);
      } catch (error) {
        problems.push(`${key}: ${String(error).slice(0, 300)}`);
      }
    }
  } finally {
    console.error = original;
  }
  const file = path.join(import.meta.dirname, "..", "..", SERVER_HTML_FILE);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(html));
  expect(problems).toEqual([]);
  expect(Object.keys(html).length).toBe(allStories.length);
});
