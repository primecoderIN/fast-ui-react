import { expect, within } from "storybook/test";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * For a play function: checks that a field shows `message` as its error the way assistive technology reads
 * it. The control is invalid and described by the message, the message is an alert, and a required control
 * says so.
 *
 *   await expectFieldError(canvasElement, canvas.getByLabelText("Name"), "Name is required", { required: true });
 */
export const expectFieldError = async (
  canvasElement: HTMLElement,
  control: HTMLElement,
  message: string,
  { required = false }: { required?: boolean } = {},
) => {
  // The story sets the error once it has rendered, so the message may arrive a moment later.
  const alert = await within(canvasElement).findByRole("alert");
  await expect(alert).toHaveTextContent(message);
  await expect(control).toHaveAttribute("aria-invalid", "true");
  await expect(control).toHaveAccessibleDescription(new RegExp(escapeRegExp(message)));
  if (required) await expect(control).toHaveAttribute("aria-required", "true");
};
