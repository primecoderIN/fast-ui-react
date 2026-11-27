// `@primecoder/fast-ui/forms`: the form fields, each bound to react-hook-form through its `control` and `name`.
// They are a separate entry so that react-hook-form is needed only by an app that imports them: the main
// entry never loads it. Each field renders the design system's label, hint, error and control.

export { FormCheckboxField, type FormCheckboxFieldProps } from "./patterns/FormField/FormCheckboxField";
export {
  FormRadioGroupField,
  type FormRadioGroupFieldProps,
  type RadioOption,
} from "./patterns/FormField/FormRadioGroupField";
export {
  FormSelectField,
  type FormSelectFieldProps,
  type SelectOption,
} from "./patterns/FormField/FormSelectField";
export { FormSwitchField, type FormSwitchFieldProps } from "./patterns/FormField/FormSwitchField";
export { FormTextAreaField, type FormTextAreaFieldProps } from "./patterns/FormField/FormTextAreaField";
export { FormTextField, type FormTextFieldProps } from "./patterns/FormField/FormTextField";
export { FormDateTimeField, type FormDateTimeFieldProps } from "./patterns/DateTimePicker/FormDateTimeField";
export {
  FormTreeSelectField,
  type FormTreeSelectFieldProps,
} from "./patterns/TreeSelect/FormTreeSelectField";
export {
  FormPhoneField,
  type FormPhoneFieldProps,
  type PhoneCountry,
  type PhoneFieldLabels,
} from "./patterns/PhoneField/FormPhoneField";
