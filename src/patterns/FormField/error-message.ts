/**
 * Validation messages are stored as i18n keys (the design system has no i18n),
 * so the caller supplies `formatError` to turn one into display text. Without
 * it the stored message is shown as is.
 */
export const toErrorText = (
  message: string | undefined,
  formatError?: (message: string) => string,
): string | undefined =>
  // react-hook-form leaves the message empty for a rule given without one (`required: true`): no text to show.
  message === undefined || message === "" ? undefined : (formatError?.(message) ?? message);
