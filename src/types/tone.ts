/**
 * The semantic tones of the foundation. Each is a set of five colours (solid,
 * tint, wash, border, text) defined in `styles/tokens.css` and used as
 * utilities such as `bg-success-tint` and `text-success-text`; a component maps
 * its `tone` prop to them with a CVA variant.
 */
export type ToneName =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral"
  | "pending"
  | "reserved";
