# TypeScript

The package ships its own declarations (`dist/**/*.d.ts`) and needs no `@types` package.

## Prop types

Each component exports its props type under the name `<Component>Props`, together with the unions its props use
(`ButtonVariant`, `AlertTone` ...):

```ts
import type { ButtonProps, ButtonVariant } from "@primecoderin/fast-ui-react";

const variant: ButtonVariant = "primary";
const props: ButtonProps = { variant, children: "Save" };
```

A component that renders an element accepts that element's attributes (a `Button` takes everything a `<button>`
does), minus the few the design system owns. The [component reference](components.md) lists what each takes.

To get the props of a component without importing its type, use React's helper:
`type Props = React.ComponentProps<typeof Button>`.

## Strictness

Optional props are declared `| undefined`, so the types work with `exactOptionalPropertyTypes: true`: passing
`undefined` to an optional prop is allowed. A unit test (`tests/unit/optional-props.test.ts`) checks every optional
property in the source, so a new prop cannot forget it.

## Form fields

The react-hook-form fields are generic over the form's values, so `name` is checked against them:

```tsx
import { useForm } from "react-hook-form";
import { FormTextField } from "@primecoderin/fast-ui-react/forms";

interface Values {
  email: string;
}

export function EmailForm() {
  const { control } = useForm<Values>();
  return <FormTextField control={control} name="email" label="Email" />; // name: "email" only
}
```

The types are `Form<Field>FieldProps<Values>`. The plain fields (`TextField` ...) need no generics:
`value` and `onValueChange` carry the type.

## Theme and tokens

- `TokenName` is the union of every token's name (generated from `tokens.css`), and `TokenValues` the object of
  values `createTheme` takes, so a misspelled token is a type error.
- `DesignSystemProviderProps` types the provider's props; `ThemePreference` (`"light" | "dark" | "system"`) its
  `themeMode`, `TextDirection` its `direction`, `TenantBranding` its `branding` and `Theme` (made by `createTheme` from a
  `ThemeDefinition`) its `theme`. `ThemeMode` is the resolved `"light" | "dark"`.

## Entries and module settings

The package is ESM only and has five entries (see [Getting started](getting-started.md)). Use
`"moduleResolution": "bundler"` (or `"node16"` / `"nodenext"`), which resolve the `exports` map; the old `"node"`
(node10) setting does not.
