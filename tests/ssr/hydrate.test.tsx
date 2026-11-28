// Every story's server HTML (from server-render.test.tsx, rendered in Node) hydrated in Chromium, as a browser does
// with a server-rendered page: React must report no mismatch, recoverable or not. A control component that renders
// differently on the client proves a mismatch is caught. The browser's clock is 12 hours behind UTC, the server's 14
// ahead, so anything rendered from today's date differs.
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { commands } from "vitest/browser";
import { expect, it } from "vitest";
import { allStories, SERVER_HTML_FILE } from "./stories";

const hydrate = async (key: string, html: string, element: ReactElement, problems: string[]): Promise<void> => {
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = html;
  try {
    const root = hydrateRoot(container, element, {
      onRecoverableError: (error) =>
        problems.push(`${key}: ${(error instanceof Error ? error.message : String(error)).slice(0, 300)}`),
    });
    await new Promise((resolve) => setTimeout(resolve, 30));
    root.unmount();
  } finally {
    container.remove();
  }
};

it("hydrates every story's server HTML without a mismatch", async () => {
  const serverHtml = JSON.parse(await commands.readFile(SERVER_HTML_FILE)) as Record<string, string>;
  const problems: string[] = [];
  const original = console.error;
  let current = "";
  console.error = (...args: unknown[]) =>
    problems.push(`${current}: console.error ${args.map(String).join(" ").slice(0, 300)}`);
  try {
    current = "control";
    const control: string[] = [];
    await hydrate("control", "<span>server</span>", <span>client</span>, control);
    expect(control.length, "a mismatch must be detected").toBeGreaterThan(0);
    problems.length = 0;

    for (const { key, Story } of allStories) {
      current = key;
      const html = serverHtml[key];
      if (html === undefined) {
        problems.push(`${key}: no server HTML (run the ssr project first: npm run test:ssr)`);
        continue;
      }
      await hydrate(key, html, <Story />, problems);
    }
  } finally {
    console.error = original;
  }
  expect(problems).toEqual([]);
});
