# Dates, files and data

| For                                                        | Use                                                                         |
| ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| A month of days always on show, to pick a day or a range   | `Calendar` (`mode="range"` for a range)                                     |
| A start and an end day in one field                        | `DateRangePicker`                                                           |
| Choosing files, by button or by drop                       | `FileUpload` (`accept`, `maxSize`, `maxFiles`, progress and errors by file) |
| Rows of text with an avatar and actions, optionally chosen | `List`                                                                      |
| A hierarchy that opens and closes, with the full keyboard  | `TreeView`                                                                  |
| A hierarchical data table (`role="treegrid"`)              | `TreeTable`                                                                 |
| Thousands of fixed-height rows without DOM bloat           | `VirtualList`                                                               |
| Drag-and-drop and keyboard-reorderable items               | `ReorderList`                                                               |
| One record's details as term and value pairs               | `DescriptionList`                                                           |
| Events in order, joined by a line                          | `Timeline`                                                                  |
| Slides that scroll and snap                                | `Carousel`                                                                  |
| Tiled SVG watermark, query highlight, or blurred PII       | `Watermark`, `Highlight`, `Sensitive`                                       |
| Sticky observer bar or scroll-to-top button                | `Affix`, `BackToTop`                                                        |
| A keyboard key, code or a command                          | `Kbd`, `CodeSnippet`, `CodeBlock`                                           |

`Calendar` and `DateRangePicker` hold days as text, `"2026-10-24"`, like `DateTimePicker`, with no time zone. A day's
button is named with its weekday and its number, "Saturday 24 October 2026", so the name contains what the button
shows. The weeks start on the locale's first day of the week (Monday for `de` or `enGB`); without a `locale`, Sunday,
and Home and End follow it. A day that cannot be read or does not exist (`"2026-02-31"`) is treated as no day. Today is
read only in the browser: rendered on a server with nothing picked and no `defaultMonth`, a calendar shows its month
once hydrated.

`FileUpload` never sends a file: the app does that, and reports how far it got through `statuses` (a `Map` from a
`File` to `{ progress, error }`). What it refuses (a type not in `accept`, a file over `maxSize`, one past
`maxFiles`) is reported through `onReject` with the reason, so the app words the message in its own language.
With `name`, the files are also kept in a hidden file input, so a form the browser submits sends them. Without
`multiple`, of several files dropped together the first is kept and the rest are reported as `count`.
`formatFileSize(bytes, locale)` writes a size for the user's locale and is exported for the app's own use.

## The date and time picker

`DateTimePicker` and `FormDateTimeField` (from `@primecoderin/fast-ui-react/forms`) pick a date, a date and time, or a time.
The value is the text a native input holds (`"2026-10-24"`, `"2026-10-24T14:05"`, `"14:05"`), with no time
zone. Like every component, the picker holds no text of its own: `labels` carries each text it shows and
announces, and `locale` is a date-fns locale for the names of months and days. Both default to English. An app
in another language passes its own:

```tsx
import { he } from "date-fns/locale/he";
import type { DateTimePickerLabels } from "@primecoderin/fast-ui-react";
import { FormDateTimeField } from "@primecoderin/fast-ui-react/forms";

const labels: DateTimePickerLabels = { select: "בחר", today: "היום" /* ...every key */ };

<FormDateTimeField control={control} name="startDate" label="Start date" labels={labels} locale={he} />;
```

`date-fns` is a dependency of the package. An app that imports a locale (`date-fns/locale/he`) lists `date-fns`
in its own `package.json` too, so the import does not depend on how the package manager lays out `node_modules`.
