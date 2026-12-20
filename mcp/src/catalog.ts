// The shape of catalog.json, which scripts/generate-mcp-catalog.mjs writes from the library's source.

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  /** The default, as written in the component's source. */
  default?: string;
  description: string;
}

export type ExportKind = "component" | "hook" | "function" | "type" | "constant" | "namespace";

export interface ExportDoc {
  name: string;
  /** `main` is the package itself; the others are its `/forms`, `/charts`, `/editor`, `/editor-forms` and `/hooks` entries. */
  entry: "main" | "forms" | "charts" | "editor" | "editor-forms" | "hooks";
  import: string;
  source: string;
  /** components, patterns, provider, theme, utils, hooks, icons, types */
  category: string;
  description: string;
  kind: ExportKind;
  /** A module marked "use client" (a React Client Component in Next.js). */
  client?: boolean;
  /**
   * A component's required props that a Server Component cannot pass (functions, react-hook-form's `control`): when
   * present, the component must be rendered from a Client Component.
   */
  clientParent?: string[];
  props?: PropDoc[];
  relatedTypes?: string[];
  signatures?: string[];
  declaration?: string;
  type?: string;
  members?: string[];
}

export interface TokenDoc {
  name: string;
  cssVariable: string;
  group: string;
  description?: string;
  light?: string;
  dark?: string;
  rtl?: string;
  utilities: string[];
}

export interface GuideDoc {
  topic: string;
  title: string;
  content: string;
}

export interface ExampleDoc {
  file: string;
  title: string;
  component: string | null;
  uses: string[];
  source: string;
}

export interface Catalog {
  package: string;
  version: string;
  peerDependencies: Record<string, string>;
  optionalPeerDependencies: string[];
  entries: { entry: string; importPath: string }[];
  exports: ExportDoc[];
  tokens: TokenDoc[];
  guides: GuideDoc[];
  examples: ExampleDoc[];
}
