import {
  ArrowRight,
  Calendar,
  CalendarClock,
  ChartLine,
  CircleAlert,
  CircleCheck,
  CirclePlus,
  ClipboardList,
  CreditCard,
  Download,
  House,
  Info,
  LayoutGrid,
  ListFilter,
  MessageCircle,
  Pencil,
  ReceiptText,
  Search,
  Settings,
  Tag,
  Trash2,
  TriangleAlert,
  UserRound,
  Users,
  UsersRound,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

/**
 * The shared icons of the design foundation, grouped by common navigation,
 * actions and status roles. Drawn as 1.5px lucide line icons with rounded ends,
 * they size by font-size (see `styles/global.css`), so an icon inside a 20px
 * tile is 20px and no size prop is needed.
 *
 * Reach for this registry before importing an icon directly, so that the same
 * action or concept uses the same icon on every screen.
 *
 * Direction: lucide's icons do not mirror in right-to-left. `arrow` points right;
 * where it means "onward", flip it with CSS for a right-to-left layout.
 */
export const FAST_ICONS = {
  // Navigation
  dashboard: LayoutGrid,
  home: House,
  activity: CalendarClock,
  analytics: ChartLine,
  billing: CreditCard,
  invoices: ReceiptText,
  plans: ClipboardList,
  tags: Tag,
  messages: MessageCircle,
  customers: Users,
  users: UserRound,
  groups: UsersRound,
  settings: Settings,
  // Actions
  search: Search,
  filter: ListFilter,
  add: CirclePlus,
  edit: Pencil,
  delete: Trash2,
  download: Download,
  calendar: Calendar,
  arrow: ArrowRight,
  // Status
  bolt: Zap,
  check: CircleCheck,
  close: X,
  warning: TriangleAlert,
  error: CircleAlert,
  info: Info,
} as const satisfies Record<string, LucideIcon>;

export type FastIconName = keyof typeof FAST_ICONS;
