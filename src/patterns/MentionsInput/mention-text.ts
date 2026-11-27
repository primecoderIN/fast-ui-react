/**
 * The text side of a mentions input, as pure functions so they are tested in Node: finding the mention being typed
 * at the caret, and putting a chosen person in its place.
 */

/** A mention being typed: where its trigger character is, and the text typed after it. */
export interface ActiveMention {
  /** The index of the trigger character, e.g. the "@". */
  start: number;
  /** What follows the trigger up to the caret: "ja" in "Ask @ja". */
  query: string;
}

/**
 * The mention the caret is in, or null. A mention starts at `trigger` that begins the text or follows white space (so
 * an address like "me@example.com" is not one) and runs to the caret with no white space in it.
 */
export const findMention = (text: string, caret: number, trigger = "@"): ActiveMention | null => {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf(trigger);
  if (start === -1) return null;
  const preceding = start === 0 ? "" : before.charAt(start - 1);
  if (preceding !== "" && !/\s/.test(preceding)) return null;
  const query = before.slice(start + trigger.length);
  if (/\s/.test(query)) return null;
  return { start, query };
};

/**
 * The text with the mention replaced by the chosen person ("Ask @ja" and "Jane Doe" make "Ask @Jane Doe "), and
 * where the caret goes: after the space that follows it.
 */
export const applyMention = (
  text: string,
  mention: ActiveMention,
  label: string,
  caret: number,
  trigger = "@",
): { text: string; caret: number } => {
  const inserted = `${trigger}${label} `;
  const after = text.slice(caret);
  return { text: `${text.slice(0, mention.start)}${inserted}${after}`, caret: mention.start + inserted.length };
};
