import { expect, screen, waitFor } from "storybook/test";

/**
 * For a play function: finds a popup (a menu, a list, a dialog) by role and waits until it shows. A popup
 * opens at opacity 0 and fades in, so a check or a click made the moment it appears can fail when the
 * machine is busy.
 *
 *   const menu = await findOpenPopup("menu");
 */
export const findOpenPopup = async (...args: Parameters<typeof screen.findByRole>) => {
  const popup = await screen.findByRole(...args);
  await waitFor(() => expect(popup).toBeVisible());
  return popup;
};
