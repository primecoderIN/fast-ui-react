// Every story, composed with the setup an app has: DesignSystemProvider around each (with the story's own branding or
// theme, as .storybook/preview.tsx does). Storybook's preview itself is not loaded: it touches `document` when it is
// imported, which a server render cannot do. Shared by server-render.test.tsx (Node) and hydrate.test.tsx (Chromium).
import type { ComponentType } from "react";
import { composeStories, setProjectAnnotations } from "@storybook/react-vite";
import { DesignSystemProvider, type TenantBranding, type Theme } from "@/design-system";

setProjectAnnotations({
  decorators: [
    (Story, { parameters }) => (
      <DesignSystemProvider
        themeMode="light"
        direction="ltr"
        branding={(parameters["branding"] as TenantBranding | undefined) ?? null}
        theme={(parameters["designTheme"] as Theme | undefined) ?? null}
      >
        <Story />
      </DesignSystemProvider>
    ),
  ],
});

const modules = import.meta.glob("../../stories/**/*.stories.tsx", { eager: true }) as Record<string, Record<string, unknown>>;

export interface StoryCase {
  /** `components/button.stories.tsx Primary` */
  key: string;
  Story: ComponentType;
}

export const allStories: StoryCase[] = Object.entries(modules).flatMap(([file, module]) =>
  Object.entries(composeStories(module as never)).map(([name, Story]) => ({
    key: `${file.replace("../../stories/", "")} ${name}`,
    Story: Story as unknown as ComponentType,
  })),
);

/** Where the server render leaves its HTML for the hydration test, relative to the repository root. */
export const SERVER_HTML_FILE = "tests/ssr/.output/server-html.json";
