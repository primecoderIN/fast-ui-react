import { expect } from "storybook/test";

/**
 * A story that shows a component's keyboard focus: once rendered, it focuses the first element matching
 * `selector`, as a Tab press would, so the focus ring is visible. It also plays on the Docs page. The story
 * fails when nothing matches `selector` or the element cannot take focus.
 *
 *   export const Keyboard: Story = { ...keyboardFocus("button") };
 */
export const keyboardFocus = (selector: string) => ({
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const element = canvasElement.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Keyboard story: nothing matches ${selector}`);
    element.focus({ preventScroll: true });
    await expect(element).toHaveFocus();
  },
  parameters: { docs: { story: { autoplay: true } } },
});

/**
 * The arrow keys for "next" and "previous" in reading order, as `userEvent.keyboard` takes them: Right and Left
 * on a left-to-right page, swapped on a right-to-left one, where tabs, segments and calendar days run the other
 * way. The story tests run every story in both directions, so a keyboard test uses these instead of a fixed key.
 *
 *   await userEvent.keyboard(readingKeys().next);
 */
export const readingKeys = () => {
  const isRtl = document.documentElement.dir === "rtl";
  return { next: isRtl ? "{ArrowLeft}" : "{ArrowRight}", previous: isRtl ? "{ArrowRight}" : "{ArrowLeft}" };
};
