"use client";

import { createContext, useContext, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "../../utils/cn";
import { IconTile, type IconTileTone } from "../../components/IconTile/IconTile";
import { Card } from "../Card/Card";

export interface StatTrend {
  /** The change as shown, e.g. "+8.4% vs last month". */
  text: string;
  /** Which way the number moved. */
  direction: "up" | "down";
  /**
   * Whether that is good news. Up is not always good (an error rate) and down is
   * not always bad, so the colour follows this, not `direction`.
   */
  sentiment: "positive" | "negative" | "neutral";
}

export interface StatProps {
  label: string;
  /** The figure, formatted by the caller. */
  value: ReactNode;
  /** A line of context under the figure, e.g. "this month". */
  description?: string | undefined;
  /** A glyph in a tile beside the label. A strip shows none. */
  icon?: ReactNode | undefined;
  /** The icon tile's colour. */
  tone?: IconTileTone | undefined;
  trend?: StatTrend | undefined;
  className?: string | undefined;
}

/** `cards`: a row of separate cards. `strip`: one card split into cells, each figure in the brand colour. */
export type StatGroupVariant = "cards" | "strip";

export interface StatGroupProps {
  /** Accessible name of the list, e.g. "Order summary". */
  "aria-label": string;
  variant?: StatGroupVariant | undefined;
  /** The `Stat`s. */
  children: ReactNode;
  className?: string | undefined;
}

const TREND_TONE: Record<StatTrend["sentiment"], string> = {
  positive: "text-success-text",
  negative: "text-error-text",
  neutral: "text-fg-secondary",
};

/** The group a Stat is in, so it renders as a list item of that kind; `null` on its own. */
const GroupVariant = createContext<StatGroupVariant | null>(null);

const Trend = ({ trend, className }: { trend: StatTrend; className?: string | undefined }) => {
  const Icon = trend.direction === "down" ? ArrowDown : ArrowUp;
  return (
    <div className={cn("flex items-center gap-1 text-tiny", TREND_TONE[trend.sentiment], className)}>
      <Icon aria-hidden="true" />
      {trend.text}
    </div>
  );
};

/** A Stat as a card: the label with its icon tile, the figure, then the context and the trend. */
const StatCard = ({ label, value, description, icon, tone = "brand", trend, className }: StatProps) => (
  // A notch tighter than the standard card (16px, not 20px).
  <Card className={cn("h-full p-4", className)}>
    <div className="flex items-center justify-between gap-3">
      <span className="text-tiny font-semibold text-fg-secondary">{label}</span>
      {icon ? <IconTile icon={icon} tone={tone} size="small" /> : null}
    </div>
    <div className="text-figure leading-none font-black text-fg tabular-nums">{value}</div>
    {description ? <div className="-mt-1.5 text-caption font-normal text-fg-tertiary">{description}</div> : null}
    {trend ? <Trend trend={trend} className="-mt-1.5" /> : null}
  </Card>
);

/** A Stat as a cell of a strip: the figure in the brand colour beside its label and context. */
const StatCell = ({ label, value, description, trend, className }: StatProps) => (
  <li
    className={cn(
      "flex min-h-21.5 items-center gap-3.5 px-6 py-4.75 not-first:border-t not-first:border-line sm:not-first:border-s sm:not-first:border-t-0",
      className,
    )}
  >
    {/* Large bold type, so the lighter brand colour holds 3:1. */}
    <span className="text-figure text-primary-large tabular-nums">{value}</span>
    <span className="flex min-w-0 flex-col">
      <span className="mb-1 text-body-sm font-semibold text-fg">{label}</span>
      {description ? <span className="text-caption font-normal text-fg-tertiary">{description}</span> : null}
      {trend ? <Trend trend={trend} /> : null}
    </span>
  </li>
);

/**
 * One figure with its label, and optionally a line of context, an icon and a trend. On its own it is a card;
 * inside a `StatGroup` it is one of the group's items, drawn as the group's variant asks.
 */
export const Stat = (props: StatProps) => {
  const group = useContext(GroupVariant);
  if (group === "strip") return <StatCell {...props} />;
  if (group === "cards") {
    return (
      <li className="min-w-0">
        <StatCard {...props} />
      </li>
    );
  }
  return <StatCard {...props} />;
};

const GROUP: Record<StatGroupVariant, string> = {
  cards: "m-0 grid list-none gap-3 p-0 sm:auto-cols-fr sm:grid-flow-col",
  strip:
    "m-0 grid list-none overflow-hidden rounded-lg border border-line bg-surface p-0 sm:auto-cols-fr sm:grid-flow-col",
};

/**
 * A named list of `Stat`s in a row, as separate cards (`cards`) or one card split into cells (`strip`). The
 * items stack on a narrow screen.
 *
 *     <StatGroup aria-label="Order summary">
 *       <Stat label="Orders" value={128} description="this month" icon={<ShoppingCart />} />
 *       <Stat label="Failed" value={4} icon={<CircleAlert />} tone="error" />
 *     </StatGroup>
 */
export const StatGroup = ({ "aria-label": ariaLabel, variant = "cards", children, className }: StatGroupProps) => (
  <GroupVariant.Provider value={variant}>
    <ul aria-label={ariaLabel} className={cn(GROUP[variant], className)}>
      {children}
    </ul>
  </GroupVariant.Provider>
);
