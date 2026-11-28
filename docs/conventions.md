# Prop conventions

Every component follows the same few rules, so one you have not used yet works like the ones you have:

| What                                                 | Props                                                                        | Examples                                                                                                                                                                                                                                          |
| ---------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A value the user picks                               | `value` + `onValueChange`                                                    | `Tabs`, `SegmentedControl`, `TextField`, `SelectField`, `RadioGroupField`, `PhoneField`, `Combobox`, `MultiSelect`, `Slider`, `NumberField`, `Rating`, `ColorPicker`, `DateTimePicker`, `SearchInput`, `TreeSelect`, `MenuRadioGroup`, `OtpInput` |
| On or off                                            | `checked` + `onCheckedChange`                                                | `CheckboxBox`, `CheckboxField`, `SwitchField`, `FormCheckboxField`, `FormSwitchField`                                                                                                                                                             |
| Pressed or not                                       | `pressed` + `onPressedChange` (a group: `value` + `onValueChange`, an array) | `ToggleButton`, `ToggleGroup`                                                                                                                                                                                                                     |
| A popup's state                                      | `open` + `onOpenChange`                                                      | `Dialog`, `Drawer`                                                                                                                                                                                                                                |
| The accessible name, where there is no visible label | `aria-label`                                                                 | `Tabs`, `SegmentedControl`, `DataTable`, `Popover`, `StatGroup`                                                                                                                                                                                   |
| Text the user reads                                  | a prop (`label`, `labels`, `title`), never built in                          | every component                                                                                                                                                                                                                                   |

**Controlled or not.** A component with a `value` (or `checked`, `open`) is controlled: you hold the state and update it
in the handler. Where a component can also keep its own state, it takes a `defaultValue` (or `defaultOpen`) instead:
`Accordion` and `Collapsible` do; the form fields are always controlled. Check a component's props in the
[component reference](components.md). A controlled field works with any form library.

A handler receives the new value itself (`onValueChange("active")`), not an event.
