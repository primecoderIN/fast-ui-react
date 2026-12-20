import type {
  CardChoiceOption,
  CascaderLabels,
  CascaderOption,
  CheckboxOption,
  ChipGroupItem,
  ColorPickerLabels,
  ComboboxOption,
  FileUploadLabels,
  MentionSuggestion,
  MultiSelectLabels,
  NumberFieldLabels,
  PhoneCountry,
  PhoneFieldLabels,
  RadioOption,
  SelectOption,
  TagsInputLabels,
  TransferListItem,
  TransferListLabels,
  TreeSelectOption,
} from "@/design-system";
import type { RichTextEditorLabels } from "@/design-system/editor";

export const ROLE_OPTIONS: readonly SelectOption[] = [
  { value: "admin", label: "Platform Admin" },
  { value: "design", label: "Design Systems Lead" },
  { value: "engineer", label: "Frontend Engineer" },
  { value: "pm", label: "Product Manager" },
];

export const DELIVERY_OPTIONS: readonly RadioOption[] = [
  { value: "standard", label: "Standard (3–5 days)" },
  { value: "express", label: "Express (1–2 days)" },
  { value: "next-day", label: "Next day" },
];

export const CHANNEL_OPTIONS: readonly CheckboxOption[] = [
  { value: "email", label: "Email alerts", description: "Receipts, invoices and security notices." },
  { value: "sms", label: "SMS alerts", description: "High-priority payout notices." },
  { value: "webhook", label: "Webhook events" },
];

export const PLAN_CARD_OPTIONS: readonly CardChoiceOption[] = [
  { value: "starter", title: "Starter", description: "Up to 5 seats & core reporting", badge: "$19/mo" },
  { value: "growth", title: "Growth", description: "Unlimited seats, SSO & audit logs", badge: "$49/mo" },
  { value: "scale", title: "Scale", description: "Dedicated cluster & SLA", badge: "$149/mo" },
];

export const CHIP_ITEMS: readonly ChipGroupItem[] = [
  { value: "accessible", label: "Accessible" },
  { value: "rtl", label: "RTL Ready" },
  { value: "dark", label: "Dark Mode" },
  { value: "branded", label: "White-label" },
];

export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { code: "US", dialCode: "+1", label: "United States (+1)", searchText: "us usa america" },
  { code: "GB", dialCode: "+44", label: "United Kingdom (+44)", searchText: "uk britain england" },
  { code: "IN", dialCode: "+91", label: "India (+91)", searchText: "india in" },
  { code: "DE", dialCode: "+49", label: "Germany (+49)", searchText: "germany deutschland de" },
];

export const PHONE_LABELS: PhoneFieldLabels = {
  countryCode: "Country code",
  noMatches: "No countries match",
};

export const NUMBER_LABELS: NumberFieldLabels = {
  increment: "Increase",
  decrement: "Decrease",
};

export const COLOR_LABELS: ColorPickerLabels = {
  choose: "Choose brand colour",
  area: "Saturation and brightness",
  areaValue: (s, b) => `${String(s)}% saturation, ${String(b)}% brightness`,
  hue: "Hue",
  hex: "Hex colour",
};

export const COLOR_SWATCHES = ["#00c5c1", "#4f46e5", "#059669", "#e11d48", "#f59e0b", "#0ea5e9"] as const;

export const FRAMEWORK_OPTIONS: readonly ComboboxOption[] = [
  { value: "nextjs", label: "Next.js App Router" },
  { value: "vite", label: "Vite + React 19" },
  { value: "remix", label: "React Router / Remix" },
  { value: "astro", label: "Astro Islands" },
];

export const AUTOCOMPLETE_SUGGESTIONS = [
  "DesignSystemProvider",
  "DataTable",
  "DateInput",
  "DateRangePicker",
  "DateTimePicker",
  "Dialog",
  "DonutChart",
  "Drawer",
] as const;

export const MULTI_SELECT_LABELS: MultiSelectLabels = {
  noMatches: "No matching options",
  remove: (label) => `Remove ${label}`,
  results: (count) => `${String(count)} options available`,
};

export const TAGS_INPUT_LABELS: TagsInputLabels = {
  remove: (tag) => `Remove ${tag}`,
};

export const TREE_SELECT_OPTIONS: readonly TreeSelectOption[] = [
  { id: "eng", label: "Engineering", parentId: null },
  { id: "fe", label: "Frontend Platform", parentId: "eng" },
  { id: "ds", label: "Design Systems", parentId: "fe" },
  { id: "be", label: "Backend & APIs", parentId: "eng" },
  { id: "ops", label: "Operations", parentId: null },
  { id: "fin", label: "Finance & Billing", parentId: "ops" },
];

export const CASCADER_OPTIONS: readonly CascaderOption[] = [
  {
    value: "us",
    label: "United States",
    children: [
      {
        value: "ca",
        label: "California",
        children: [
          { value: "sf", label: "San Francisco" },
          { value: "la", label: "Los Angeles" },
        ],
      },
      {
        value: "ny",
        label: "New York",
        children: [{ value: "nyc", label: "New York City" }],
      },
    ],
  },
  {
    value: "in",
    label: "India",
    children: [
      {
        value: "ka",
        label: "Karnataka",
        children: [{ value: "blr", label: "Bengaluru" }],
      },
      {
        value: "mh",
        label: "Maharashtra",
        children: [{ value: "mum", label: "Mumbai" }],
      },
    ],
  },
];

export const CASCADER_LABELS: CascaderLabels = {
  choose: "Choose region",
  column: (level) => `Level ${String(level + 1)}`,
};

export const FILE_UPLOAD_LABELS: FileUploadLabels = {
  drop: "Drop files here or click to browse",
  browse: "Choose files",
  remove: (fileName) => `Remove ${fileName}`,
};

export const MENTION_SUGGESTIONS: readonly MentionSuggestion[] = [
  { id: "ada", label: "Ada Lovelace", description: "Principal Architect" },
  { id: "grace", label: "Grace Hopper", description: "Compiler Lead" },
  { id: "maya", label: "Maya Lin", description: "Design Systems" },
  { id: "omar", label: "Omar Farouk", description: "Platform Ops" },
];

export const TRANSFER_ITEMS: readonly TransferListItem[] = [
  { id: "read", label: "Read dashboards" },
  { id: "export", label: "Export CSV & PDF" },
  { id: "billing", label: "Manage billing" },
  { id: "members", label: "Invite members" },
  { id: "tokens", label: "Configure tenant branding" },
];

export const TRANSFER_LABELS: TransferListLabels = {
  available: "Available permissions",
  chosen: "Granted permissions",
  moveToChosen: "Grant selected",
  moveToAvailable: "Revoke selected",
  moveAllToChosen: "Grant all",
  moveAllToAvailable: "Revoke all",
  count: (ticked, total) => `${String(ticked)} of ${String(total)} selected`,
};

export const EDITOR_LABELS: RichTextEditorLabels = {
  toolbar: "Formatting toolbar",
  bold: "Bold",
  italic: "Italic",
  heading: "Heading",
  bulletList: "Bullet list",
  orderedList: "Ordered list",
  link: "Insert link",
  undo: "Undo",
  redo: "Redo",
  linkUrl: "Link URL",
  linkApply: "Apply",
  linkRemove: "Remove link",
  linkCancel: "Cancel",
};
