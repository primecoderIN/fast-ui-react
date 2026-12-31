# Forms

Every form field comes in two forms. The **plain field** is in the main entry and works with any form library or
none: it is controlled, taking `value` and `onValueChange` (`checked` and `onCheckedChange` for a checkbox or
switch), and the validation message as `errorMessage`. The **bound field** is in the `/forms` entry and takes a
react-hook-form `control` and a `name` instead; it renders the plain field. An app that does not use
react-hook-form never loads it.

| Plain field (main entry) | Bound to react-hook-form (`/forms`) |
| ------------------------ | ----------------------------------- |
| `TextField`              | `FormTextField`                     |
| `PasswordField`          | `FormPasswordField`                 |
| `CurrencyField`          | `FormCurrencyField`                 |
| `TextAreaField`          | `FormTextAreaField`                 |
| `SelectField`            | `FormSelectField`                   |
| `CheckboxField`          | `FormCheckboxField`                 |
| `CheckboxGroupField`     | `FormCheckboxGroupField`            |
| `SwitchField`            | `FormSwitchField`                   |
| `RadioGroupField`        | `FormRadioGroupField`               |
| `MaskedTextField`        | `FormMaskedField`                   |
| `PhoneField`             | `FormPhoneField`                    |
| `DateTimePicker`         | `FormDateTimeField`                 |
| `TreeSelect`             | `FormTreeSelectField`               |

These inputs are **bare controls**, like `DateTimePicker` and `TreeSelect`: the box alone, without a label,
hint or message. Each has a bound field in `/forms` that adds them.

| Bare control (main entry)     | Bound to react-hook-form (`/forms`)   | The value                                               |
| ----------------------------- | ------------------------------------- | ------------------------------------------------------- |
| `Combobox`                    | `FormComboboxField`                   | the chosen option's `value`, or `""`                    |
| `Autocomplete`                | `FormAutocompleteField`               | the text                                                |
| `MultiSelect`                 | `FormMultiSelectField`                | an array of the chosen options' `value`s                |
| `TagsInput`                   | `FormTagsInputField`                  | an array of the tags                                    |
| `NumberField`                 | `FormNumberField`                     | a number, or `null` while empty                         |
| `Slider`                      | `FormSliderField`                     | a number, or an array of numbers for a range            |
| `Rating`                      | `FormRatingField`                     | a number from 0 (none) to the number of stars           |
| `ColorPicker`                 | `FormColorField`                      | the colour as `"#rrggbb"`, or `""`                      |
| `DateRangePicker`             | `FormDateRangeField`                  | `{ start, end }`, `"yyyy-MM-dd"` each                   |
| `DateInput`                   | `FormDateInputField`                  | `"yyyy-MM-dd"`, or `""`                                 |
| `TimeInput`                   | `FormTimeInputField`                  | `"HH:mm"` (or `"HH:mm:ss"` with `showSeconds`), or `""` |
| `ChipGroup`                   | `FormChipGroupField`                  | an array of the selected chips' `value`s                |
| `CardChoice`                  | `FormCardChoiceField`                 | a chosen `value` string, or `string[]` with `multiple`  |
| `FileUpload`                  | `FormFileUploadField`                 | an array of `File`s                                     |
| `TransferList`                | `FormTransferListField`               | an array of the chosen items' `id`s                     |
| `Cascader`                    | `FormCascaderField`                   | the path: an array of the `value` of each step          |
| `MentionsInput`               | `FormMentionsField`                   | the text, with each mention written into it             |
| `RichTextEditor` (`/editor`)  | `FormRichTextField` (`/editor-forms`) | the text as HTML                                        |
| `ToggleButton`, `ToggleGroup` | none                                  | pressed or not; an array of the pressed items' `value`s |

Without react-hook-form, put a bare control in `FieldFrame` for its label, message and hint, and give the control
the label's id so it is named by it:

```tsx
import { useId, useState } from "react";
import { Combobox, FieldFrame } from "@primecoderin/fast-ui-react";

export function TeamField({ teams }: { teams: { value: string; label: string }[] }) {
  const labelId = useId();
  const [team, setTeam] = useState("");
  return (
    <FieldFrame label="Team" labelId={labelId} invalid={false}>
      <Combobox
        aria-labelledby={labelId}
        options={teams}
        value={team}
        onValueChange={setTeam}
        noMatchesLabel="No team matches"
      />
    </FieldFrame>
  );
}
```

With state of your own, or any other form library:

```tsx
import { useState } from "react";
import { Button, SelectField, TextField } from "@primecoderin/fast-ui-react";

export function MemberForm({ roles, save }: { roles: { value: string; label: string }[]; save: () => void }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  return (
    <form onSubmit={save}>
      <TextField
        label="Name"
        value={name}
        onValueChange={setName}
        errorMessage={name === "" ? "Enter a name" : undefined}
      />
      <SelectField label="Role" value={role} onValueChange={setRole} options={roles} />
      <Button type="submit" variant="primary">
        Save
      </Button>
    </form>
  );
}
```

With react-hook-form:

```tsx
import { useForm } from "react-hook-form";
import { Button } from "@primecoderin/fast-ui-react";
import { FormTextField, FormSelectField } from "@primecoderin/fast-ui-react/forms";

export function MemberForm({
  roles,
  save,
}: {
  roles: { value: string; label: string }[];
  save: (values: { name: string; role: string }) => void;
}) {
  const { control, handleSubmit } = useForm({ defaultValues: { name: "", role: "" } });
  return (
    <form onSubmit={handleSubmit(save)}>
      <FormTextField control={control} name="name" label="Name" rules={{ required: "Enter a name" }} />
      <FormSelectField
        control={control}
        name="role"
        label="Role"
        options={roles}
        rules={{ required: "Choose a role" }}
      />
      <Button type="submit" variant="primary">
        Save
      </Button>
    </form>
  );
}
```

The bound fields take the plain field's props, except the ones react-hook-form supplies (`value`, `onValueChange`,
`errorMessage`, `invalid`, `onBlur`, `inputRef`, and `name`, which is typed to the form's field names), and add
`rules` (react-hook-form's validation rules, on every bound field) and `formatError`, which turns a stored validation message into display text. A
plain field takes the text as it is: `errorMessage` is already in the user's language. `inputRef` and `onBlur`
are for a form library that focuses the first invalid field and tracks which fields were left.

A `Slider` cannot be named by `<label htmlFor>`: Base UI puts the `id` on a part that is not the range input, so
give it `aria-labelledby` (a `FieldFrame` label id) or `aria-label`.

The pieces to build a field of your own (`FieldFrame`, `fieldControl`, `fieldInput`, `toErrorText`) stay in the
main entry.
