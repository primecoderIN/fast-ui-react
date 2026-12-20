import { useState } from "react";
import { Bell, Check, FolderKanban, Info, Sparkles, Zap } from "lucide-react";
import {
  Alert,
  AspectRatio,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  EmptyState,
  IconTile,
  Image,
  Indicator,
  LoadingOverlay,
  NotificationList,
  ProgressBar,
  ProgressCircle,
  Result,
  SegmentedControl,
  SkeletonCard,
  SkeletonItem,
  SkeletonTable,
  SkeletonText,
  Spinner,
  StateIcon,
  StatusBadge,
  Tag,
  TagGroup,
  Typography,
  useAppToast,
  type NotificationItem,
  type ResultStatus,
  type TagGroupItem,
} from "@/design-system";
import { DemoCard } from "../DemoCard";

const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#007d79"/><circle cx="96" cy="64" r="28" fill="#ffd400"/><path d="M0 148 L92 92 L172 138 L236 102 L320 154 L320 180 L0 180 Z" fill="#00c5c1"/></svg>',
)}`;

const INITIAL_TAGS: readonly TagGroupItem[] = [
  { id: "status", label: "Status: Active" },
  { id: "tier", label: "Tier: Enterprise" },
  { id: "region", label: "Region: EU" },
];

const INITIAL_NOTIFICATIONS: readonly NotificationItem[] = [
  {
    id: "n1",
    title: "Release 1.1.0 published",
    description: "All 163 components and MCP catalog passed verification.",
    timestamp: "2m ago",
    unread: true,
    tone: "success",
  },
  {
    id: "n2",
    title: "Ada Lovelace commented",
    description: "Reviewed the RTL alignment for DateInput and MonthPicker.",
    timestamp: "18m ago",
    unread: true,
    leading: <Avatar name="Ada Lovelace" size={40} tone="soft" />,
  },
  {
    id: "n3",
    title: "Usage report ready",
    description: "Monthly tenant analytics export is ready to download.",
    timestamp: "Yesterday",
    unread: false,
    tone: "info",
  },
];

export function FeedbackDisplaySection() {
  const toast = useAppToast();
  const [filterTags, setFilterTags] = useState<readonly TagGroupItem[]>(INITIAL_TAGS);
  const [progress, setProgress] = useState(68);
  const [resultStatus, setResultStatus] = useState<ResultStatus>("success");
  const [overlayLoading, setOverlayLoading] = useState(true);
  const [notifications, setNotifications] = useState<readonly NotificationItem[]>(INITIAL_NOTIFICATIONS);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="Alerts & Live Toasts"
        description="Four semantic alert tones plus live toast notifications (semantic intents and brand tone)."
        components={["Alert", "DesignSystemProvider"]}
        docsId="patterns-alert--docs"
      >
        <div className="flex flex-col gap-3">
          <Alert tone="info" title="Heads up" description="Tenant branding updates every component at runtime." />
          <Alert tone="success" title="Synced" description="All design tokens passed WCAG AA checks." />
          <Alert tone="warning" title="Approaching quota" description="Workspace storage reached 85%." />
          <Alert tone="error" title="Action failed" description="Check the billing address and retry." />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="primary"
              size="small"
              icon={<Bell />}
              onClick={() => toast.success("Saved with active tenant brand", { tone: "brand" })}
            >
              Brand Toast
            </Button>
            <Button variant="secondary" size="small" onClick={() => toast.success("Invoice paid")}>
              Success
            </Button>
            <Button variant="secondary" size="small" onClick={() => toast.info("Sync queued")}>
              Info
            </Button>
            <Button variant="secondary" size="small" onClick={() => toast.warning("Session expiring soon")}>
              Warning
            </Button>
            <Button variant="secondary" size="small" onClick={() => toast.error("Network request failed")}>
              Error
            </Button>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="Badges, Tags, TagGroup & Typography"
        description="Status badges, removable tag chips, icon tiles, state discs, and the typography scale."
        components={["StatusBadge", "Tag", "TagGroup", "Typography", "IconTile", "StateIcon"]}
        docsId="components-statusbadge--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone="success" dot>
              Active
            </StatusBadge>
            <StatusBadge tone="info" dot>
              In review
            </StatusBadge>
            <StatusBadge tone="warning" dot>
              Expiring
            </StatusBadge>
            <StatusBadge tone="error" dot>
              Failed
            </StatusBadge>
            <StatusBadge tone="pending" dot>
              Pending
            </StatusBadge>
            <StatusBadge tone="reserved" dot>
              Reserved
            </StatusBadge>
            <StatusBadge tone="neutral">Draft</StatusBadge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="brand" strong>
              Brand Tag
            </Tag>
            <Tag tone="neutral">Neutral Tag</Tag>
            <IconTile icon={<Sparkles />} tone="brand" size="small" />
            <IconTile icon={<Zap />} tone="sky" size="small" />
            <StateIcon icon={<Check />} tone="success" size="small" />
            <StateIcon icon={<Info />} tone="info" size="small" />
          </div>

          <div className="flex flex-col gap-2">
            <TagGroup
              aria-label="Active filter tags"
              items={filterTags}
              labels={{ remove: (label) => `Remove ${label}`, clearAll: "Clear all" }}
              onRemove={(id) => {
                setFilterTags((curr) => curr.filter((item) => item.id !== id));
              }}
              onClearAll={() => {
                setFilterTags([]);
              }}
            />
            {filterTags.length === 0 ? (
              <div>
                <Button variant="tertiary" size="small" onClick={() => setFilterTags(INITIAL_TAGS)}>
                  Restore tags
                </Button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-1 border-t border-line-subtle pt-3">
            <Typography variant="h4">Typography heading (h4)</Typography>
            <Typography variant="body" tone="secondary">
              Body copy using semantic foreground tokens.
            </Typography>
            <Typography variant="caption" tone="brand">
              Brand-toned caption metadata.
            </Typography>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="Avatar, AvatarGroup, Indicator, Image & AspectRatio"
        description="Initials avatars, overlapping stacks, corner status indicators, graceful image fallbacks, and locked ratios."
        components={["Avatar", "AvatarGroup", "Indicator", "Image", "AspectRatio"]}
        docsId="components-avatargroup--docs"
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-5">
            <Indicator tone="success" position="bottom-end" pulse label="Online">
              <Avatar name="Ada Lovelace" size={40} />
            </Indicator>
            <Indicator tone="error" position="top-end" content={7} label="7 unread">
              <Button variant="secondary" icon={<Bell />} aria-label="Inbox" />
            </Indicator>
            <AvatarGroup
              aria-label="6 collaborators"
              max={4}
              size={38}
              overflowLabel={(count) => `${String(count)} more collaborators`}
              items={[
                { id: "1", name: "Ada Lovelace" },
                { id: "2", name: "Grace Hopper" },
                { id: "3", name: "Maya Lin" },
                { id: "4", name: "Omar Farouk" },
                { id: "5", name: "Priya Nair" },
                { id: "6", name: "Lucas Meyer" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Image src={SAMPLE_IMAGE} alt="Sample preview" ratio={16 / 9} radius="lg" />
            <Image
              src={undefined}
              alt="Fallback preview"
              ratio={16 / 9}
              radius="lg"
              fallback={<span className="text-caption font-semibold text-fg-secondary">Fallback</span>}
            />
            <AspectRatio ratio={16 / 9} className="rounded-lg border border-line bg-subtle">
              <div className="flex size-full items-center justify-center text-caption font-semibold text-fg-secondary">
                AspectRatio 16:9
              </div>
            </AspectRatio>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="ProgressBar, ProgressCircle & Spinner"
        description="Determinate & indeterminate linear bars, circular SVG rings, and inline spinners."
        components={["ProgressBar", "ProgressCircle", "Spinner"]}
        docsId="components-progresscircle--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => setProgress((p) => Math.max(0, p - 15))}>
              -15%
            </Button>
            <Button variant="secondary" size="small" onClick={() => setProgress((p) => Math.min(100, p + 15))}>
              +15%
            </Button>
          </div>
          <ProgressBar
            label="Deployment rollout"
            value={progress}
            showLabel
            displayValue={`${String(progress)}%`}
            tone={progress === 100 ? "success" : "primary"}
          />
          <ProgressBar label="Background sync" valueText="Syncing in background" />
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <ProgressCircle label="Rollout ring" value={progress} tone={progress === 100 ? "success" : "primary"}>
              {`${String(progress)}%`}
            </ProgressCircle>
            <ProgressCircle label="Indeterminate ring" size="small" />
            <div className="flex items-center gap-3">
              <Spinner size="tiny" />
              <Spinner size="medium" />
              <Spinner size="large" label="Loading sample" />
            </div>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="Skeletons & LoadingOverlay"
        description="Skeleton placeholders (item, text, card, table) and an inert loading veil over a live region."
        components={["SkeletonItem", "SkeletonText", "SkeletonCard", "SkeletonTable", "LoadingOverlay"]}
        docsId="patterns-loadingoverlay--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <SkeletonItem size={16} width="70%" />
              <SkeletonText label="Loading paragraph" lines={3} />
            </div>
            <SkeletonCard label="Loading summary card" />
          </div>
          <SkeletonTable label="Loading rows" rows={2} columns={3} />

          <div className="flex flex-col gap-2 border-t border-line-subtle pt-3">
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold text-fg-body">Interactive LoadingOverlay</span>
              <Button variant="secondary" size="small" onClick={() => setOverlayLoading((v) => !v)}>
                {overlayLoading ? "Stop loading" : "Start loading"}
              </Button>
            </div>
            <LoadingOverlay loading={overlayLoading} label="Refreshing invoices" showLabel blur className="rounded-lg">
              <Card padding="medium">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-sm text-fg-secondary">Covered controls stay inert while loading.</span>
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => toast.info("Action inside region clicked", { tone: "brand" })}
                  >
                    Run action
                  </Button>
                </div>
              </Card>
            </LoadingOverlay>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="EmptyState, Result & NotificationList"
        description="Empty views, full outcome screens (6 statuses), and an interactive persistent notification inbox."
        components={["EmptyState", "Result", "NotificationList"]}
        docsId="patterns-notificationlist--docs"
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl
            aria-label="Result status"
            value={resultStatus}
            onValueChange={(val) => setResultStatus(val as ResultStatus)}
            items={[
              { value: "success", label: "Success" },
              { value: "error", label: "Error" },
              { value: "warning", label: "Warning" },
              { value: "not-found", label: "404" },
              { value: "forbidden", label: "403" },
            ]}
          />
          <div className="rounded-lg border border-line bg-faint">
            <Result
              status={resultStatus}
              title={`Outcome: ${resultStatus}`}
              description="Switch the status above to preview each built-in state icon and tone."
              className="py-6"
              actions={
                <Button variant="secondary" size="small" onClick={() => setResultStatus("success")}>
                  Reset
                </Button>
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-caption font-semibold text-fg-body">NotificationList</span>
            {notifications.length < INITIAL_NOTIFICATIONS.length ? (
              <Button variant="tertiary" size="small" onClick={() => setNotifications(INITIAL_NOTIFICATIONS)}>
                Restore all
              </Button>
            ) : null}
          </div>
          <NotificationList
            items={notifications}
            labels={{
              list: "Sample notifications",
              unread: "Unread",
              markRead: (item) => `Mark ${item.title} as read`,
              dismiss: (item) => `Dismiss ${item.title}`,
            }}
            onRead={(id) =>
              setNotifications((curr) => curr.map((item) => (item.id === id ? { ...item, unread: false } : item)))
            }
            onDismiss={(id) => setNotifications((curr) => curr.filter((item) => item.id !== id))}
            empty={
              <EmptyState
                variant="inline"
                icon={<FolderKanban />}
                title="All caught up"
                description="No unread notifications left."
                action={
                  <Button variant="secondary" size="small" onClick={() => setNotifications(INITIAL_NOTIFICATIONS)}>
                    Restore inbox
                  </Button>
                }
              />
            }
          />
        </div>
      </DemoCard>
    </div>
  );
}
