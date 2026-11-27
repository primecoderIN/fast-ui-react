import { cva } from "class-variance-authority";

/*
 * The classes the form fields share: the field shell (label, control, messages),
 * the control box of a text input / text area / select trigger, and the label of
 * a checkbox, radio or switch. Figma: "Core Components / Inputs" and "Controls".
 */

/**
 * The field shell. Vertical is one column; horizontal puts the label in a 260px
 * column beside a 183px control, with the messages under the control. The
 * `group/field` name lets the messages find their column. `content-start` keeps
 * the rows at their own height when a taller neighbour stretches the field.
 */
export const fieldRoot = cva("group/field grid min-w-0 content-start", {
  variants: {
    orientation: {
      vertical: "grid-cols-[minmax(0,1fr)]",
      horizontal: "grid-cols-[260px_minmax(0,183px)] items-center",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

/**
 * The label of a field (or the legend of a group). It turns red when the field
 * is invalid. Above the control it is Figma's field label: 13px medium ink, 7px
 * above the box. Beside the control, in the 260px column of an Add/Edit form,
 * it keeps the app's 14px regular label.
 */
export const fieldLabel = cva("block data-invalid:text-error-text", {
  variants: {
    orientation: {
      vertical: "text-body-sm font-medium text-fg",
      horizontal: "text-body text-fg",
    },
    size: { small: "", medium: "", large: "" },
  },
  compoundVariants: [
    { orientation: "vertical", size: "small", className: "mb-1.5" },
    { orientation: "vertical", size: ["medium", "large"], className: "mb-1.75" },
  ],
  defaultVariants: { size: "medium", orientation: "vertical" },
});

/** The clickable label that wraps a checkbox, radio or switch and its text. */
export const fieldChoice =
  "inline-flex cursor-pointer items-center gap-2.5 text-body-sm font-normal text-fg-body data-disabled:cursor-not-allowed data-disabled:text-fg-disabled";

/**
 * The box around a text input, a text area or a select trigger. It is the box,
 * not the inner input, that shows focus, error, success and disabled, so an
 * input with an icon beside it is outlined as one. Figma: a 1px grey border on
 * white; focused, a 3px teal ring at 12% (the border is `primary-active`, which
 * holds 3:1 on white, where Figma's teal does not); invalid, the red border and a
 * 3px red ring at 8%. Read-only and disabled boxes are the soft grey.
 */
export const fieldControl = cva(
  [
    "box-border flex w-full min-w-0 items-center gap-2 border border-line bg-surface text-start font-normal text-fg outline-none",
    "transition-[border-color,box-shadow] duration-150 ease-standard",
    "focus-within:border-primary-active focus-within:ring-3 focus-within:ring-primary/12",
    "has-[input[readonly]]:bg-subtle",
    // Success and error stay drawn while the field is idle; focus makes their ring stronger.
    "data-success:border-success-solid data-success:ring-3 data-success:ring-success-solid/10",
    "data-success:focus-within:border-success-solid data-success:focus-within:ring-success-solid/20",
    "data-invalid:border-error-solid data-invalid:ring-3 data-invalid:ring-error-solid/8",
    "data-invalid:focus-within:border-error-solid data-invalid:focus-within:ring-error-solid/20",
    "data-disabled:cursor-not-allowed data-disabled:bg-subtle data-disabled:text-fg-secondary",
    // A bare icon beside the text (a search glyph, a unit mark) reads as secondary.
    "[&>svg]:size-4.25 [&>svg]:text-fg-tertiary data-disabled:[&>svg]:text-fg-disabled",
  ],
  {
    variants: {
      size: {
        small: "min-h-8 rounded-md px-3 text-caption",
        medium: "min-h-10.5 rounded-md px-3 text-body-sm",
        // The roomier inputs of Figma's dialogs.
        large: "min-h-11.5 rounded-tile px-3 text-body-sm",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

/** The `<input>` inside a control box: no chrome of its own, it fills the box. */
export const fieldInput =
  "m-0 min-w-0 flex-1 self-stretch appearance-none border-0 bg-transparent p-0 text-ellipsis outline-none placeholder:text-fg-tertiary disabled:cursor-not-allowed";

/**
 * A removable value inside a field's box: a chosen option of a multi-select, a tag of a tags input. A grey pill
 * with the text and, at the end, the button that removes it. A chip that has the keyboard focus (or is
 * highlighted by the arrow keys) turns teal.
 */
export const fieldChip =
  "box-border inline-flex max-w-full min-w-0 items-center gap-0.5 rounded-pill bg-subtle py-0.5 ps-2.5 pe-0.75 text-caption text-fg-body outline-none data-highlighted:bg-primary-light data-highlighted:text-primary-text focus-visible:ring-2 focus-visible:ring-focus data-disabled:text-fg-disabled";

/** The button at the end of a chip that removes it. */
export const fieldChipRemove =
  "inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-fg-secondary outline-none hover:bg-pressed hover:text-fg focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed [&_svg]:size-3";

/** The box of a field that holds chips and an input: it wraps onto more lines instead of scrolling. */
export const fieldChipsBox = "h-auto flex-wrap gap-1.5 py-1.5 cursor-text";
