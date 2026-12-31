// `@primecoderin/fast-ui-react/forms`: the form fields, each bound to react-hook-form through its `control` and `name`.
// They are a separate entry so that react-hook-form is needed only by an app that imports them: the main
// entry never loads it. Each renders the main entry's plain field (`FormTextField` renders `TextField`, ...) with
// the value, the validation message and the focus-on-error ref taken from react-hook-form.

export { FormCheckboxField, type FormCheckboxFieldProps } from "./patterns/FormField/FormCheckboxField";
export {
  FormRadioGroupField,
  type FormRadioGroupFieldProps,
  type RadioOption,
} from "./patterns/FormField/FormRadioGroupField";
export { FormSelectField, type FormSelectFieldProps, type SelectOption } from "./patterns/FormField/FormSelectField";
export { FormSwitchField, type FormSwitchFieldProps } from "./patterns/FormField/FormSwitchField";
export { FormTextAreaField, type FormTextAreaFieldProps } from "./patterns/FormField/FormTextAreaField";
export { FormTextField, type FormTextFieldProps } from "./patterns/FormField/FormTextField";
export { FormDateTimeField, type FormDateTimeFieldProps } from "./patterns/DateTimePicker/FormDateTimeField";
export { FormTreeSelectField, type FormTreeSelectFieldProps } from "./patterns/TreeSelect/FormTreeSelectField";
export {
  FormPhoneField,
  type FormPhoneFieldProps,
  type PhoneCountry,
  type PhoneFieldLabels,
} from "./patterns/PhoneField/FormPhoneField";
export { FormComboboxField, type FormComboboxFieldProps } from "./patterns/Combobox/FormComboboxField";
export { FormAutocompleteField, type FormAutocompleteFieldProps } from "./patterns/Combobox/FormAutocompleteField";
export { FormMultiSelectField, type FormMultiSelectFieldProps } from "./patterns/Combobox/FormMultiSelectField";
export { FormTagsInputField, type FormTagsInputFieldProps } from "./patterns/TagsInput/FormTagsInputField";
export { FormSliderField, type FormSliderFieldProps } from "./patterns/FormField/FormSliderField";
export { FormNumberField, type FormNumberFieldProps } from "./patterns/NumberField/FormNumberField";
export { FormRatingField, type FormRatingFieldProps } from "./patterns/FormField/FormRatingField";
export { FormColorField, type FormColorFieldProps } from "./patterns/ColorPicker/FormColorField";
export { FormDateRangeField, type FormDateRangeFieldProps } from "./patterns/Calendar/FormDateRangeField";
export { FormFileUploadField, type FormFileUploadFieldProps } from "./patterns/FileUpload/FormFileUploadField";
export { FormTransferListField, type FormTransferListFieldProps } from "./patterns/TransferList/FormTransferListField";
export { FormCascaderField, type FormCascaderFieldProps } from "./patterns/Cascader/FormCascaderField";
export { FormMentionsField, type FormMentionsFieldProps } from "./patterns/MentionsInput/FormMentionsField";
export { FormDateInputField, type FormDateInputFieldProps } from "./patterns/DateInput/FormDateInputField";
export { FormTimeInputField, type FormTimeInputFieldProps } from "./patterns/TimeInput/FormTimeInputField";
export { FormChipGroupField, type FormChipGroupFieldProps } from "./patterns/FormField/FormChipGroupField";
export {
  FormCheckboxGroupField,
  type FormCheckboxGroupFieldProps,
  type CheckboxOption,
} from "./patterns/FormField/FormCheckboxGroupField";
export {
  FormCardChoiceField,
  type FormCardChoiceFieldProps,
  type CardChoiceOption,
} from "./patterns/CardChoice/FormCardChoiceField";
export { FormMaskedField, type FormMaskedFieldProps } from "./patterns/MaskedTextField/FormMaskedField";
export { FormPasswordField, type FormPasswordFieldProps } from "./patterns/PasswordField/FormPasswordField";
export { FormCurrencyField, type FormCurrencyFieldProps } from "./patterns/CurrencyField/FormCurrencyField";
