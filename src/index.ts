// The design system's public API, grouped as its folders and Storybook are: foundations, components (single
// controls and marks), patterns (compositions of components) and hooks. The app imports only from here.

export {
  DesignSystemProvider,
  type DesignSystemProviderProps,
  type ToastLabelsInput,
} from "./provider/DesignSystemProvider";

// ---- Foundations ----
// Colour and layout are CSS variables in styles/tokens.css, exposed to Tailwind by styles/theme.css (the app's
// stylesheet imports both).
export { getChartPalette, heatmapGradient, type ChartPalette, type RgbaColor } from "./theme/chart-palette";
export { applyTenantBranding, type TenantBranding } from "./theme/tenant-branding";
export { applyTheme, createTheme, type Theme, type ThemeDefinition, type TokenValues } from "./theme/create-theme";
export { TOKEN_NAMES, type TokenName } from "./theme/token-names";
export { applyThemeMode, applyThemePreference, restoreThemeAttribute } from "./theme/theme-switch";
export { THEME_STYLE_ID, BRANDING_STYLE_ID } from "./theme/style-element";
export { FAST_ICONS, type FastIconName } from "./icons/icons";
export { cn } from "./utils/cn";
export type { TextDirection, ThemeMode, ThemePreference } from "./types/direction";
export type { ToneName } from "./types/tone";

// ---- Components ----
export { AspectRatio, type AspectRatioProps } from "./components/AspectRatio/AspectRatio";
export { Avatar, getInitials, type AvatarProps, type AvatarSize } from "./components/Avatar/Avatar";
export { AvatarGroup, type AvatarGroupItem, type AvatarGroupProps } from "./components/AvatarGroup/AvatarGroup";
export { Button, type ButtonProps, type ButtonVariant } from "./components/Button/Button";
export {
  ButtonGroup,
  SplitButton,
  type ButtonGroupProps,
  type SplitButtonProps,
} from "./components/ButtonGroup/ButtonGroup";
export { CheckboxBox, type CheckboxBoxProps } from "./components/Checkbox/CheckboxBox";
export { Chip, ChipGroup, type ChipGroupItem, type ChipGroupProps, type ChipProps } from "./components/Chip/Chip";
export { IconTile, type IconTileProps, type IconTileTone } from "./components/IconTile/IconTile";
export { Image, type ImageFit, type ImageProps, type ImageRadius } from "./components/Image/Image";
export {
  Indicator,
  type IndicatorPosition,
  type IndicatorProps,
  type IndicatorTone,
} from "./components/Indicator/Indicator";
export { InlineError, type InlineErrorProps } from "./components/InlineError/InlineError";
export {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
} from "./components/Menu/Menu";
export { ContextMenu, type ContextMenuProps } from "./components/Menu/ContextMenu";
export { OtpInput, type OtpInputProps } from "./components/OtpInput/OtpInput";
export { HoverPopover } from "./components/Popover/HoverPopover";
export { Popover } from "./components/Popover/Popover";
export { ProgressBar, type ProgressBarProps, type ProgressTone } from "./components/ProgressBar/ProgressBar";
export {
  ProgressCircle,
  type ProgressCircleProps,
  type ProgressCircleSize,
} from "./components/ProgressCircle/ProgressCircle";
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedItem,
} from "./components/SegmentedControl/SegmentedControl";
export {
  SkeletonCard,
  SkeletonItem,
  SkeletonTable,
  SkeletonText,
  type SkeletonItemProps,
  type SkeletonProps,
  type SkeletonTableProps,
  type SkeletonTextProps,
} from "./components/Skeleton/Skeleton";
export { Spinner, type SpinnerProps } from "./components/Spinner/Spinner";
export { StateIcon, type StateIconProps } from "./components/StateIcon/StateIcon";
export { StatusBadge, type StatusBadgeProps, type StatusTone } from "./components/StatusBadge/StatusBadge";
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeaderCell,
  TableRow,
  type TableBodyProps,
  type TableCaptionProps,
  type TableCellProps,
  type TableFooterProps,
  type TableHeadProps,
  type TableHeaderCellProps,
  type TableProps,
  type TableRowProps,
} from "./components/Table/Table";
export { Tabs, type TabItem } from "./components/Tabs/Tabs";
export { Tag, type TagProps } from "./components/Tag/Tag";
export type { ToastIntent, ToastLabels } from "./components/Toast/toast-manager";
export { Tooltip } from "./components/Tooltip/Tooltip";
export { createTooltipGroup } from "./components/Tooltip/TooltipGroup";
export {
  Typography,
  type TextStyleName,
  type TypographyProps,
  type TypographyTone,
} from "./components/Typography/Typography";

// ---- Patterns ----
export { Alert, type AlertProps, type AlertTone } from "./patterns/Alert/Alert";
export { Dialog, type DialogProps } from "./patterns/Dialog/Dialog";
export { Card, type CardPadding, type CardProps, type CardVariant } from "./patterns/Card/Card";
export {
  Stat,
  StatGroup,
  type StatGroupProps,
  type StatGroupVariant,
  type StatProps,
  type StatTrend,
} from "./patterns/Stat/Stat";
export {
  DataTable,
  type DataTableColumn,
  type DataTableExpansion,
  type DataTableProps,
  type DataTableSelection,
  type DataTableSort,
} from "./patterns/DataTable/DataTable";
export { EmptyState, type EmptyStateProps } from "./patterns/EmptyState/EmptyState";
export { TagGroup, type TagGroupItem, type TagGroupLabels, type TagGroupProps } from "./patterns/TagGroup/TagGroup";
export { SearchInput, type SearchInputProps } from "./patterns/SearchInput/SearchInput";
export { Drawer, type DrawerPadding, type DrawerProps, type DrawerSide } from "./patterns/Drawer/Drawer";
export { Pagination, type PaginationLabels } from "./patterns/Pagination/Pagination";

// The date and time picker. Its value is the text a native date, datetime or time input holds.
export { DateTimePicker, type DateTimePickerProps } from "./patterns/DateTimePicker/DateTimePicker";
export type { DateTimePickerLabels } from "./patterns/DateTimePicker/picker-labels";
export { TreeSelect, type TreeSelectProps, type TreeSelectOption } from "./patterns/TreeSelect/TreeSelect";
export { joinPhone, readInternationalPhone, splitPhone } from "./patterns/PhoneField/phone-value";

// The form fields, controlled: `value` + `onValueChange` (or `checked` + `onCheckedChange`), with the validation
// message as `errorMessage`. They work with any form library or none. Bound to react-hook-form, each is a
// `Form*` field of the separate entry `@primecoderin/fast-ui-react/forms` (forms.ts), so an app without react-hook-form
// never loads it.
export { TextField, type TextFieldProps } from "./patterns/FormField/TextField";
export { TextAreaField, type TextAreaFieldProps } from "./patterns/FormField/TextAreaField";
export { SelectField, type SelectFieldProps, type SelectOption } from "./patterns/FormField/SelectField";
export { CheckboxField, type CheckboxFieldProps } from "./patterns/FormField/CheckboxField";
export {
  CheckboxGroupField,
  type CheckboxGroupFieldProps,
  type CheckboxOption,
} from "./patterns/FormField/CheckboxGroupField";
export { SwitchField, type SwitchFieldProps } from "./patterns/FormField/SwitchField";
export { RadioGroupField, type RadioGroupFieldProps, type RadioOption } from "./patterns/FormField/RadioGroupField";
export {
  PhoneField,
  type PhoneFieldProps,
  type PhoneCountry,
  type PhoneFieldLabels,
} from "./patterns/PhoneField/PhoneField";

// Choice and number inputs. Each is a bare control: give it `aria-label`, or put it in a FieldFrame for a label,
// a message and a hint. The `Form*Field` of each, bound to react-hook-form, is in the forms entry.
export { Combobox, type ComboboxOption, type ComboboxProps } from "./patterns/Combobox/Combobox";
export { Autocomplete, type AutocompleteProps } from "./patterns/Combobox/Autocomplete";
export { MultiSelect, type MultiSelectLabels, type MultiSelectProps } from "./patterns/Combobox/MultiSelect";
export { TagsInput, type TagsInputLabels, type TagsInputProps } from "./patterns/TagsInput/TagsInput";
export { Slider, type SliderProps } from "./components/Slider/Slider";
export { NumberField, type NumberFieldLabels, type NumberFieldProps } from "./patterns/NumberField/NumberField";
export { Rating, type RatingProps } from "./components/Rating/Rating";
export { ToggleButton, type ToggleButtonProps } from "./components/ToggleButton/ToggleButton";
export { ToggleGroup, type ToggleGroupItem, type ToggleGroupProps } from "./components/ToggleGroup/ToggleGroup";
export { ColorPicker, type ColorPickerLabels, type ColorPickerProps } from "./patterns/ColorPicker/ColorPicker";
export { hexToHsv, hsvToHex, parseHex, type Hsv } from "./patterns/ColorPicker/color-value";

// What any field is built from.
export type { FieldOrientation, FieldSize } from "./patterns/FormField/field-types";
// The pieces a field with its own control is built from (a picker that opens a panel): the shell with
// label and messages, the box of the control, the message-to-text step and the floating panel's surface.
export { FieldFrame, type FieldFrameProps } from "./patterns/FormField/FieldFrame";
export { fieldControl, fieldInput } from "./patterns/FormField/field-styles";
export { toErrorText } from "./patterns/FormField/error-message";
export * as popup from "./utils/popup";

// Layout and navigation. Stack, Grid and Container lay a page out with the design system's spacing, so an app that
// imports `styles.css` needs no Tailwind of its own; AppShell frames the app, SideNav and NavigationMenu navigate it.
export { Stack, type StackProps } from "./components/Stack/Stack";
export { Grid, type GridProps } from "./components/Grid/Grid";
export { Container, type ContainerProps } from "./components/Container/Container";
export type { LayoutAlign, LayoutElement, LayoutGap, LayoutJustify } from "./utils/layout";
export { Separator, type SeparatorProps } from "./components/Separator/Separator";
export { Link, type LinkProps } from "./components/Link/Link";
export { Breadcrumbs, type BreadcrumbItem, type BreadcrumbsProps } from "./patterns/Breadcrumbs/Breadcrumbs";
export { Accordion, type AccordionItem, type AccordionProps } from "./patterns/Accordion/Accordion";
export { Collapsible, type CollapsibleProps } from "./components/Collapsible/Collapsible";
export { ScrollArea, type ScrollAreaProps } from "./components/ScrollArea/ScrollArea";
export {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  type ToolbarButtonProps,
  type ToolbarProps,
} from "./patterns/Toolbar/Toolbar";
export { Menubar, MenubarMenu, type MenubarMenuProps, type MenubarProps } from "./patterns/Menubar/Menubar";
export {
  NavigationMenu,
  type NavigationMenuItem,
  type NavigationMenuLink,
  type NavigationMenuProps,
} from "./patterns/NavigationMenu/NavigationMenu";
export {
  SideNav,
  type SideNavItem,
  type SideNavLeaf,
  type SideNavProps,
  type SideNavSection,
} from "./patterns/SideNav/SideNav";
export { AppShell, type AppShellLabels, type AppShellProps } from "./patterns/AppShell/AppShell";
export { Stepper, type StepperLabels, type StepperProps, type StepperStep } from "./patterns/Stepper/Stepper";

// Dates, files and data display.
export {
  Calendar,
  type CalendarLabels,
  type CalendarProps,
  type CalendarRangeProps,
  type CalendarSingleProps,
  type DateRangeValue,
} from "./patterns/Calendar/Calendar";
export {
  DateRangePicker,
  ENGLISH_RANGE_LABELS,
  type DateRangePickerLabels,
  type DateRangePickerProps,
} from "./patterns/Calendar/DateRangePicker";
export {
  FileUpload,
  type FileUploadLabels,
  type FileUploadProps,
  type FileUploadRejection,
  type FileUploadRejectionReason,
  type FileUploadStatus,
} from "./patterns/FileUpload/FileUpload";
export { formatFileSize, matchesAccept } from "./patterns/FileUpload/file-size";
export { List, type ListItem, type ListProps } from "./patterns/List/List";
export { TreeView, type TreeViewItem, type TreeViewProps } from "./patterns/TreeView/TreeView";
export {
  DescriptionList,
  type DescriptionListItem,
  type DescriptionListProps,
} from "./patterns/DescriptionList/DescriptionList";
export { Timeline, type TimelineEvent, type TimelineProps } from "./patterns/Timeline/Timeline";
export { Carousel, type CarouselLabels, type CarouselProps } from "./patterns/Carousel/Carousel";
export { Kbd, type KbdProps } from "./components/Kbd/Kbd";
export { CodeSnippet, type CodeSnippetLabels, type CodeSnippetProps } from "./components/CodeSnippet/CodeSnippet";

// Advanced components.
export {
  CommandPalette,
  type CommandGroup,
  type CommandItem,
  type CommandPaletteLabels,
  type CommandPaletteProps,
} from "./patterns/CommandPalette/CommandPalette";
export {
  ResizablePanels,
  type ResizablePanel,
  type ResizablePanelsLabels,
  type ResizablePanelsProps,
} from "./patterns/ResizablePanels/ResizablePanels";
export {
  TransferList,
  type TransferListItem,
  type TransferListLabels,
  type TransferListProps,
} from "./patterns/TransferList/TransferList";
export { Cascader, type CascaderLabels, type CascaderOption, type CascaderProps } from "./patterns/Cascader/Cascader";
export { MentionsInput, type MentionSuggestion, type MentionsInputProps } from "./patterns/MentionsInput/MentionsInput";
export { Tour, type TourLabels, type TourProps, type TourStep } from "./patterns/Tour/Tour";
export {
  FloatingActionButton,
  type FloatingActionButtonProps,
} from "./components/FloatingActionButton/FloatingActionButton";
export { QRCode, type QRCodeProps } from "./patterns/QRCode/QRCode";

// Feedback and display.
export { Popconfirm, type PopconfirmProps, type PopconfirmTone } from "./patterns/Popconfirm/Popconfirm";
export { Result, type ResultProps, type ResultStatus } from "./patterns/Result/Result";
export { LoadingOverlay, type LoadingOverlayProps } from "./patterns/LoadingOverlay/LoadingOverlay";
export {
  NotificationList,
  type NotificationAction,
  type NotificationItem,
  type NotificationListLabels,
  type NotificationListProps,
} from "./patterns/NotificationList/NotificationList";

// Phase 8 inputs.
export {
  DateInput,
  ENGLISH_DATE_INPUT_LABELS,
  type DateInputLabels,
  type DateInputProps,
} from "./patterns/DateInput/DateInput";
export type { DateOrder } from "./patterns/DateInput/date-segments";
export {
  TimeInput,
  ENGLISH_TIME_INPUT_LABELS,
  type TimeInputLabels,
  type TimeInputProps,
} from "./patterns/TimeInput/TimeInput";
export type { TimeHourCycle } from "./patterns/TimeInput/time-segments";
export {
  MonthPicker,
  ENGLISH_MONTH_PICKER_LABELS,
  type MonthPickerLabels,
  type MonthPickerProps,
} from "./patterns/MonthPicker/MonthPicker";
export {
  YearPicker,
  ENGLISH_YEAR_PICKER_LABELS,
  type YearPickerLabels,
  type YearPickerProps,
} from "./patterns/YearPicker/YearPicker";
export {
  CardChoice,
  type CardChoiceMultipleProps,
  type CardChoiceOption,
  type CardChoiceProps,
  type CardChoiceSingleProps,
} from "./patterns/CardChoice/CardChoice";
export { MaskedTextField, type MaskedTextFieldProps } from "./patterns/MaskedTextField/MaskedTextField";
export { applyMask, maskPlaceholder, type MaskedResult } from "./patterns/MaskedTextField/mask-engine";
export { EditableText, type EditableTextProps } from "./patterns/EditableText/EditableText";

// Auth, finance, utility, enterprise data and AI components.
export { Affix, type AffixProps } from "./components/Affix/Affix";
export { BackToTop, type BackToTopProps } from "./components/BackToTop/BackToTop";
export { Watermark, type WatermarkProps } from "./components/Watermark/Watermark";
export { Highlight, type HighlightProps } from "./components/Highlight/Highlight";
export { Sensitive, type SensitiveProps } from "./components/Sensitive/Sensitive";
export {
  PasswordField,
  ENGLISH_PASSWORD_LABELS,
  type PasswordFieldLabels,
  type PasswordFieldProps,
} from "./patterns/PasswordField/PasswordField";
export {
  DEFAULT_PASSWORD_RULES,
  evaluatePasswordStrength,
  type PasswordRule,
  type PasswordRuleResult,
  type PasswordStrengthLevel,
  type PasswordStrengthResult,
} from "./patterns/PasswordField/password-strength";
export { CurrencyField, type CurrencyFieldProps } from "./patterns/CurrencyField/CurrencyField";
export { formatEditableNumber, parseLocaleNumber } from "./patterns/CurrencyField/locale-number";
export {
  TreeTable,
  ENGLISH_TREE_TABLE_LABELS,
  type TreeTableLabels,
  type TreeTableNode,
  type TreeTableProps,
} from "./patterns/TreeTable/TreeTable";
export { VirtualList, type VirtualListHandle, type VirtualListProps } from "./patterns/VirtualList/VirtualList";
export {
  ReorderList,
  ENGLISH_REORDER_LABELS,
  type ReorderItem,
  type ReorderListLabels,
  type ReorderListProps,
} from "./patterns/ReorderList/ReorderList";
export {
  ImageLightbox,
  ENGLISH_LIGHTBOX_LABELS,
  type ImageLightboxLabels,
  type ImageLightboxProps,
  type LightboxImage,
} from "./patterns/ImageLightbox/ImageLightbox";
export {
  CodeBlock,
  ENGLISH_CODE_BLOCK_LABELS,
  type CodeBlockLabels,
  type CodeBlockProps,
} from "./patterns/CodeBlock/CodeBlock";
export { MessageBubble, type MessageBubbleProps, type MessageRole } from "./patterns/MessageBubble/MessageBubble";
export {
  MessageScroller,
  type MessageScrollerHandle,
  type MessageScrollerProps,
} from "./patterns/MessageScroller/MessageScroller";
export {
  PromptInput,
  ENGLISH_PROMPT_INPUT_LABELS,
  type PromptInputLabels,
  type PromptInputProps,
} from "./patterns/PromptInput/PromptInput";
export {
  PromptSuggestions,
  type PromptSuggestion,
  type PromptSuggestionsProps,
} from "./patterns/PromptSuggestions/PromptSuggestions";
export {
  Trace,
  ENGLISH_TRACE_STATUS_LABELS,
  type TraceProps,
  type TraceStatusLabels,
  type TraceStep,
  type TraceStepStatus,
} from "./patterns/Trace/Trace";

// ---- Hooks ----
export { useAppToast } from "./hooks/useAppToast";
