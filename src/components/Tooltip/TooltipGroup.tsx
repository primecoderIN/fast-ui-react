"use client";

import type { ReactElement, ReactNode } from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import * as popup from "../../utils/popup";
import { TOOLTIP } from "./Tooltip";

interface TooltipGroupTriggerProps {
  content: ReactNode;
  /** The element the tooltip describes. It is the trigger itself, so it keeps its own props. */
  children: ReactElement;
}

/**
 * Many triggers, one tooltip: for a table of readings where every figure explains
 * itself on hover and a tooltip each would mean hundreds of them. Render the
 * group's `Host` once, anywhere under the triggers' page, and wrap each figure in
 * a `Trigger`. Like Tooltip it is supplementary, shown on hover and keyboard focus
 * only, so the figure needs its own accessible name.
 *
 *   const readings = createTooltipGroup();   // once, at module level
 *   <readings.Host />
 *   <readings.Trigger content="Power import"><span>0.0</span></readings.Trigger>
 */
export const createTooltipGroup = () => {
  const handle = BaseTooltip.createHandle<ReactNode>();

  const Host = () => (
    <BaseTooltip.Root handle={handle}>
      {({ payload }) => (
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner className={popup.positioner} sideOffset={8}>
            <BaseTooltip.Popup className={TOOLTIP}>{payload}</BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      )}
    </BaseTooltip.Root>
  );

  const Trigger = ({ content, children }: TooltipGroupTriggerProps) => (
    <BaseTooltip.Trigger handle={handle} payload={content} render={children} />
  );

  return { Host, Trigger };
};
