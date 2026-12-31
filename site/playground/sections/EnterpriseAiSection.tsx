import { useRef, useState } from "react";
import { Code2, ShieldCheck, Zap } from "lucide-react";
import {
  Affix,
  BackToTop,
  Button,
  CodeBlock,
  Highlight,
  ImageLightbox,
  MessageBubble,
  MessageScroller,
  PromptInput,
  PromptSuggestions,
  ReorderList,
  Sensitive,
  StatusBadge,
  Tag,
  Trace,
  TreeTable,
  VirtualList,
  Watermark,
  type DataTableColumn,
  type LightboxImage,
  type MessageScrollerHandle,
  type PromptSuggestion,
  type ReorderItem,
  type TraceStep,
  type TreeTableNode,
  type VirtualListHandle,
} from "@/design-system";
import { DemoCard } from "../DemoCard";

interface DeptRow {
  name: string;
  lead: string;
  budget: string;
  tone: "success" | "info" | "warning";
  status: string;
}

const TREE_COLUMNS: readonly DataTableColumn<DeptRow>[] = [
  { id: "name", header: "Department", cell: (row) => <span className="font-medium text-fg">{row.name}</span> },
  { id: "lead", header: "Lead", cell: (row) => row.lead },
  { id: "budget", header: "Budget", align: "end", cell: (row) => row.budget },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <StatusBadge tone={row.tone} size="small">
        {row.status}
      </StatusBadge>
    ),
  },
];

const TREE_NODES: readonly TreeTableNode<DeptRow>[] = [
  {
    id: "eng",
    data: { name: "Engineering", lead: "Maya Lin", budget: "$4.2M", tone: "success", status: "On track" },
    children: [
      {
        id: "ds",
        data: { name: "Design System", lead: "Samira Patel", budget: "$620K", tone: "info", status: "Shipping" },
      },
      {
        id: "ai",
        data: { name: "AI Platform", lead: "Kenji Sato", budget: "$2.4M", tone: "warning", status: "Scaling" },
      },
    ],
  },
  {
    id: "ops",
    data: { name: "Operations", lead: "Elena Novak", budget: "$1.5M", tone: "success", status: "On track" },
  },
];

const VIRTUAL_ROWS = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  service: index % 3 === 0 ? "gateway" : index % 3 === 1 ? "billing" : "worker",
  text: `Event #${String(index + 1)} completed in ${String(10 + (index % 38))} ms`,
}));

const INITIAL_REORDER: ReorderItem[] = [
  { id: "auth", label: "Authentication", description: "Passkeys, SSO and session limits" },
  { id: "billing", label: "Billing & Invoices", description: "Currency meters and tax receipts" },
  { id: "webhooks", label: "Webhooks", description: "Signed retries and delivery logs" },
];

const makeSvgSlide = (title: string, bg: string, accent: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="32" font-weight="700">${title}</text></svg>`,
  )}`;

const LIGHTBOX_IMAGES: readonly LightboxImage[] = [
  {
    src: makeSvgSlide("System Architecture", "#101d27", "#00c5c1"),
    alt: "System architecture",
    caption: "Multi-region",
  },
  { src: makeSvgSlide("Latency Telemetry", "#142230", "#38bdf8"), alt: "Latency telemetry", caption: "P99 overview" },
  { src: makeSvgSlide("Release Pipeline", "#1d1a2f", "#a78bfa"), alt: "Release pipeline", caption: "Canary stages" },
];

const TRACE_STEPS: readonly TraceStep[] = [
  { id: "t1", title: "Inspect workspace package manifest", status: "success", duration: "38 ms" },
  {
    id: "t2",
    title: "Query Fast UI MCP catalog",
    status: "success",
    duration: "96 ms",
    detail: "Matched 182 exported components and 161 design tokens.",
  },
  { id: "t3", title: "Verify WCAG AA light, dark & RTL checks", status: "running" },
];

const PROMPT_SUGGESTIONS: readonly PromptSuggestion[] = [
  {
    id: "a11y",
    label: "Audit accessibility",
    description: "Check roles, contrast and keyboard navigation",
    prompt: "Run a WCAG AA audit on the checkout flow",
    icon: <ShieldCheck />,
  },
  {
    id: "bundle",
    label: "Check bundle size",
    description: "Inspect tree-shaking and optional peers",
    icon: <Zap />,
  },
  {
    id: "snippet",
    label: "Write form example",
    description: "Combine FormPasswordField and FormCurrencyField",
    icon: <Code2 />,
  },
];

const SAMPLE_TSX = `import { MessageBubble, PromptInput, Trace } from "@primecoderin/fast-ui-react";

export function AssistantPanel() {
  return <PromptInput placeholder="Ask about your workspace..." />;
}`;

export function EnterpriseAiSection() {
  const [reorderItems, setReorderItems] = useState<ReorderItem[]>(INITIAL_REORDER);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [affixed, setAffixed] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<{ id: number; role: "user" | "assistant"; author: string; text: string }[]>([
    {
      id: 1,
      role: "assistant",
      author: "Fast UI Assistant",
      text: "Ask a question below or pick a starter prompt to test the AI chat primitives.",
    },
  ]);
  const virtualRef = useRef<VirtualListHandle>(null);
  const scrollerRef = useRef<MessageScrollerHandle>(null);

  const handleSend = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, role: "user", author: "You", text },
      {
        id: prev.length + 2,
        role: "assistant",
        author: "Fast UI Assistant",
        text: `Queued "${text}" across 182 React 19 components.`,
      },
    ]);
    queueMicrotask(() => {
      scrollerRef.current?.scrollToBottom();
    });
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="TreeTable"
        description="Hierarchical role='treegrid' with RTL indentation, ArrowRight/ArrowLeft expand, and row selection."
        components={["TreeTable"]}
        docsId="patterns-treetable--docs"
        span={2}
      >
        <TreeTable
          nodes={TREE_NODES}
          columns={TREE_COLUMNS}
          defaultExpandedIds={["eng"]}
          selectable
          aria-label="Organization departments"
        />
      </DemoCard>

      <DemoCard
        title="VirtualList"
        description="SSR-safe windowed viewport rendering only visible rows out of 5,000 items with imperative scrollToIndex."
        components={["VirtualList"]}
        docsId="patterns-virtuallist--docs"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption text-fg-secondary">5,000 items virtualized</span>
            <Button
              size="small"
              variant="secondary"
              onClick={() => {
                virtualRef.current?.scrollToIndex(2500);
              }}
            >
              Jump to #2501
            </Button>
          </div>
          <VirtualList
            listRef={virtualRef}
            items={VIRTUAL_ROWS}
            itemHeight={40}
            height={220}
            aria-label="Virtualized events"
            getItemKey={(row) => row.id}
            renderItem={(row) => (
              <div className="flex w-full items-center justify-between gap-2">
                <span className="truncate">{row.text}</span>
                <Tag size="small" tone="neutral">
                  {row.service}
                </Tag>
              </div>
            )}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="ReorderList"
        description="Drag-and-drop plus Alt+ArrowUp / Alt+ArrowDown keyboard and button reordering with live announcements."
        components={["ReorderList"]}
        docsId="patterns-reorderlist--docs"
      >
        <ReorderList items={reorderItems} onItemsChange={setReorderItems} aria-label="Workspace settings order" />
      </DemoCard>

      <DemoCard
        title="ImageLightbox"
        description="Base UI modal gallery with 0.5x–3x zoom, 90° rotation, thumbnails, and RTL keyboard shortcuts."
        components={["ImageLightbox"]}
        docsId="patterns-imagelightbox--docs"
      >
        <div className="flex flex-wrap gap-2">
          {LIGHTBOX_IMAGES.map((image, idx) => (
            <Button
              key={image.alt}
              size="small"
              variant={idx === 0 ? "primary" : "secondary"}
              onClick={() => {
                setLightboxIndex(idx);
                setLightboxOpen(true);
              }}
            >
              Open {image.alt}
            </Button>
          ))}
        </div>
        <ImageLightbox
          open={lightboxOpen}
          onOpenChange={setLightboxOpen}
          images={LIGHTBOX_IMAGES}
          activeIndex={lightboxIndex}
          onActiveIndexChange={setLightboxIndex}
        />
      </DemoCard>

      <DemoCard
        title="Watermark, Highlight & Sensitive"
        description="CSP-friendly diagonal SVG watermarks, XSS-safe <mark> search highlighting, and click-to-reveal PII masking."
        components={["Watermark", "Highlight", "Sensitive"]}
        docsId="components-watermark--docs"
      >
        <div className="flex flex-col gap-3">
          <Watermark text="CONFIDENTIAL" subtext="Audit copy" className="rounded-md border border-line bg-faint p-4">
            <p className="m-0 text-body-sm text-fg-body">
              <Highlight text="Quarterly account balance for Acme Cloud Workspace:" query="Acme Cloud" />
            </p>
            <div className="mt-2 flex items-center gap-2 text-body font-semibold text-fg">
              <span>Balance:</span>
              <Sensitive revealOnClick aria-label="Toggle balance visibility">
                <span className="font-mono tabular-nums">$148,920.50</span>
              </Sensitive>
              <span className="text-micro font-normal text-fg-tertiary">(click to toggle)</span>
            </div>
          </Watermark>
        </div>
      </DemoCard>

      <DemoCard
        title="Affix & BackToTop"
        description="IntersectionObserver sticky status container and reduced-motion-aware back-to-top button."
        components={["Affix", "BackToTop"]}
        docsId="components-affix--docs"
      >
        <div className="flex flex-col gap-3">
          <div className="h-36 overflow-y-auto rounded-md border border-line bg-page p-3">
            <div className="h-6 text-micro text-fg-tertiary">Scroll container preview</div>
            <Affix offsetTop={0} onAffixedChange={setAffixed}>
              <div className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-1.5 shadow-sm">
                <span className="text-caption font-semibold text-fg">Sticky header</span>
                <StatusBadge tone={affixed ? "success" : "neutral"} size="small">
                  {affixed ? "Affixed" : "Inline"}
                </StatusBadge>
              </div>
            </Affix>
            <div className="h-44 pt-3 text-caption text-fg-secondary">Scroll down inside this box to pin the bar.</div>
          </div>
          <div className="flex items-center gap-2">
            <BackToTop label="Back to top" alwaysVisible showLabel position="static" />
            <BackToTop label="Top" alwaysVisible position="static" />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="CodeBlock"
        description="Multi-line LTR code viewer with filename/language header, line numbers, highlighted lines, word wrap, and copy."
        components={["CodeBlock"]}
        docsId="patterns-codeblock--docs"
      >
        <CodeBlock code={SAMPLE_TSX} language="tsx" filename="AssistantPanel.tsx" highlightLines={[4]} />
      </DemoCard>

      <DemoCard
        title="AI Chat Suite: MessageScroller, MessageBubble, PromptInput, PromptSuggestions & Trace"
        description="Complete accessible AI workspace primitives: role-aware bubbles, scrollable log, auto-growing composer, starter cards, and reasoning trace."
        components={["MessageScroller", "MessageBubble", "PromptInput", "PromptSuggestions", "Trace"]}
        docsId="patterns-promptinput--docs"
        span={2}
      >
        <div className="flex flex-col gap-4">
          <Trace title="Reasoning & tool calls" steps={TRACE_STEPS} />

          <MessageScroller scrollerRef={scrollerRef} height={220} aria-label="Demo assistant conversation">
            <MessageBubble sender="system">Connected · Fast UI React v2.0</MessageBubble>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                sender={message.role}
                author={message.author}
                streaming={streaming && message.id === messages.length && message.role === "assistant"}
              >
                {message.text}
              </MessageBubble>
            ))}
          </MessageScroller>

          <PromptSuggestions
            items={PROMPT_SUGGESTIONS}
            variant="cards"
            aria-label="Starter prompts"
            onSelect={(_, text) => {
              setPrompt(text);
            }}
          />

          <PromptInput
            value={prompt}
            onValueChange={setPrompt}
            placeholder="Ask anything (Enter to send, Shift+Enter for newline)..."
            streaming={streaming}
            onSubmit={handleSend}
            onStop={() => {
              setStreaming(false);
            }}
            footer={
              <Button
                size="small"
                variant="subtle"
                onClick={() => {
                  setStreaming((prev) => !prev);
                }}
              >
                {streaming ? "Streaming ON" : "Simulate stream"}
              </Button>
            }
          />
        </div>
      </DemoCard>
    </div>
  );
}
