// The design system's public API, grouped as its folders and Storybook are: foundations, components (single
// controls and marks), patterns (compositions of components) and hooks. The app imports only from here.

export { DesignSystemProvider } from "./provider/DesignSystemProvider";

// ---- Foundations ----
// Colour and layout are CSS variables in styles/tokens.css, exposed to Tailwind by styles/theme.css (the app's
// stylesheet imports both).
export { getChartPalette, heatmapGradient, type ChartPalette, type RgbaColor } from "./theme/chart-palette";
export { applyTenantBranding, type TenantBranding } from "./theme/tenant-branding";
export { applyTheme, createTheme, type Theme, type ThemeDefinition, type TokenValues } from "./theme/create-theme";
export { TOKEN_NAMES, type TokenName } from "./theme/token-names";
export { applyThemeMode, applyThemePreference } from "./theme/theme-switch";
export { FAST_ICONS, type FastIconName } from "./icons/icons";
export { cn } from "./utils/cn";
export type { TextDirection, ThemeMode, ThemePreference } from "./types/direction";
export type { ToneName } from "./types/tone";

// ---- Components ----
export { Avatar, getInitials, type AvatarSize } from "./components/Avatar/Avatar";
export { Button, type ButtonProps, type ButtonVariant } from "./components/Button/Button";
export { CheckboxBox } from "./components/Checkbox/CheckboxBox";
export { IconTile, type IconTileTone } from "./components/IconTile/IconTile";
export { InlineError } from "./components/InlineError/InlineError";
export {
  Menu,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from "./components/Menu/Menu";
export { OtpInput } from "./components/OtpInput/OtpInput";
export { HoverPopover } from "./components/Popover/HoverPopover";
export { Popover } from "./components/Popover/Popover";
export { ProgressBar } from "./components/ProgressBar/ProgressBar";
export { SegmentedControl, type SegmentedItem } from "./components/SegmentedControl/SegmentedControl";
export {
  SkeletonCard,
  SkeletonItem,
  SkeletonTable,
  SkeletonText,
} from "./components/Skeleton/Skeleton";
export { Spinner } from "./components/Spinner/Spinner";
export { StateIcon } from "./components/StateIcon/StateIcon";
export { StatusBadge, type StatusTone } from "./components/StatusBadge/StatusBadge";
export { Tabs, type TabItem } from "./components/Tabs/Tabs";
export { Tag } from "./components/Tag/Tag";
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
  type DataTableSelection,
  type DataTableSort,
} from "./patterns/DataTable/DataTable";
export { EmptyState } from "./patterns/EmptyState/EmptyState";
export { TagGroup, type TagGroupItem, type TagGroupLabels, type TagGroupProps } from "./patterns/TagGroup/TagGroup";
export { SearchInput } from "./patterns/SearchInput/SearchInput";
export { Drawer, type DrawerPadding, type DrawerProps, type DrawerSide } from "./patterns/Drawer/Drawer";
export { Pagination, type PaginationLabels } from "./patterns/Pagination/Pagination";

// The date and time picker. Its value is the text a native date, datetime or time input holds.
export { DateTimePicker, type DateTimePickerProps } from "./patterns/DateTimePicker/DateTimePicker";
export type { DateTimePickerLabels } from "./patterns/DateTimePicker/picker-labels";
export {
  TreeSelect,
  type TreeSelectProps,
  type TreeSelectOption,
} from "./patterns/TreeSelect/TreeSelect";
export { joinPhone, splitPhone } from "./patterns/PhoneField/phone-value";

// The form fields bound to react-hook-form are a separate entry, `@primecoder/fast-ui/forms` (forms.ts), so
// an app without react-hook-form never loads it. What follows is what any field is built from.
export type { FieldOrientation, FieldSize } from "./patterns/FormField/field-types";
// The pieces a field with its own control is built from (a picker that opens a panel): the shell with
// label and messages, the box of the control, the message-to-text step and the floating panel's surface.
export { FieldFrame } from "./patterns/FormField/FieldFrame";
export { fieldControl, fieldInput } from "./patterns/FormField/field-styles";
export { toErrorText } from "./patterns/FormField/error-message";
export * as popup from "./utils/popup";

// ---- Hooks ----
export { useAppToast } from "./hooks/useAppToast";
