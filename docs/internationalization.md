# Internationalization

The package holds no text of its own, so it works in any language the app can translate, and it lays out
right to left as it does left to right.

## Text

Every string a user reads arrives through props: `label`, `hint`, `errorMessage`, and `labels` objects for
components with several strings (`PaginationLabels`, `ToastLabels`, `PhoneFieldLabels`, `DateTimePickerLabels`,
`DateRangePickerLabels`, `RichTextEditorLabels`, and so on). Pass the app's translations from whichever library it
uses (react-intl, i18next, Lingui, next-intl); the package has no dependency on any of them.

A few components export English defaults for their `labels` so a demo works at once: `ENGLISH_PICKER_LABELS`,
`ENGLISH_RANGE_LABELS`, `ENGLISH_TOAST_LABELS`. They are English only and meant to be replaced; an app that ships
in other languages passes its own.

Validation messages follow the same rule: a plain field takes `errorMessage`, and a react-hook-form field stores a
message key and shows what the app's `formatError` returns (see [Forms](forms.md)).

## Right to left

`DesignSystemProvider` sets `dir` and `data-theme` on `<html>`:

```tsx
<DesignSystemProvider themeMode="light" direction="rtl">
  {children}
</DesignSystemProvider>
```

- **Switching at run time.** Pass a new `direction` (from the app's state or its locale) and the provider updates
  `dir` on `<html>` straight away: the layout mirrors, the arrow keys reverse and the right-to-left font applies, with
  no reload. On unmount it puts back the `dir` the page had before.
- **A region in the other direction** (a right-to-left quote in a left-to-right page): put `dir` on that region's
  element yourself and wrap it in a second `DesignSystemProvider` with the same `direction`. The inner provider only
  tells Base UI's behaviour (arrow keys, popup placement) the direction; the outer one keeps the theme and `<html>`.

- Layouts use logical properties (`ps-*`, `pe-*`, `ms-*`, `inset-s-*`, `text-start`), so they mirror without
  `rtl:` overrides. `rtl:` appears only for a glyph or a slide that must flip.
- Arrow keys follow the reading direction: in a right-to-left layout, ArrowRight moves to the previous item.
- Icons that point somewhere (the calendar's previous and next arrows, for one) flip with `rtl:rotate-180`. Charts do not: an axis of numbers or dates reads left
  to right in a right-to-left language too.
- Every story is tested in both directions, so a component that breaks when mirrored fails the build. The
  toolbar's **Direction** switch shows it in Storybook.

## Numbers, dates and calendars

- `NumberField` takes `locale` and `format` (any `Intl.NumberFormat` options).
- File sizes format through `Intl.NumberFormat`.
- The calendars, date and date-time pickers take a date-fns `locale` for the names of months and days and the first day of the week: import it
  from `date-fns/locale/<code>` (for example `he` or `ar-SA`) and pass it. `date-fns` is a dependency of the
  package; an app that already uses it shares the copy. Dates are always written day first and times in 24 hours,
  whatever the locale. See [Dates, files and data](dates-files-data.md).

## Fonts

Inter, the default font, covers Latin, Cyrillic, Greek and Vietnamese, but not Hebrew or Arabic, so a right-to-left
page (any language) switches to Arial. For Arabic, Persian or Urdu, CJK or Indic scripts, set a font made for the
script with `createTheme` (see [Theme, branding and tokens](theming.md)) and keep a fallback after it. A font set
that way applies in both directions; switch it with the language if the two need different fonts.

## Not covered

Month and day names follow `locale`, but the date and time order do not. There is no built-in translation catalogue, pluralization or message formatting, and no automatic locale
detection: the app decides the language and direction and passes both in.
