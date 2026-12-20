import { useState } from "react";
import {
  Calendar,
  DateInput,
  DateRangePicker,
  DateTimePicker,
  MonthPicker,
  TimeInput,
  YearPicker,
  type DateRangeValue,
} from "@/design-system";
import { DemoCard } from "../DemoCard";

export function DatesTimeSection() {
  const [singleDay, setSingleDay] = useState("2026-10-24");
  const [range, setRange] = useState<DateRangeValue>({ start: "2026-10-08", end: "2026-10-16" });
  const [pickerRange, setPickerRange] = useState<DateRangeValue>({ start: "2026-10-05", end: "2026-10-14" });
  const [dateTime, setDateTime] = useState("2026-10-24T14:30");
  const [typedDate, setTypedDate] = useState("2026-10-24");
  const [typedTime24, setTypedTime24] = useState("14:30");
  const [typedTime12, setTypedTime12] = useState("09:15:30");
  const [month, setMonth] = useState("2026-10");
  const [year, setYear] = useState<number | null>(2026);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="DateInput & TimeInput (Keyboard Segments)"
        description="Type digits directly with auto-advancing spinbuttons, paste ISO/localized values, or open popovers."
        components={["DateInput", "TimeInput"]}
        docsId="patterns-dateinput--docs"
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <span className="text-caption font-semibold text-fg-body">DateInput (dd/mm/yyyy + Calendar)</span>
            <DateInput value={typedDate} onValueChange={setTypedDate} clearable aria-label="Typed date" />
            <code className="text-micro text-fg-secondary">value: {typedDate || "(empty)"}</code>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="text-caption font-semibold text-fg-body">TimeInput (24h + sliders)</span>
              <TimeInput value={typedTime24} onValueChange={setTypedTime24} clearable aria-label="24-hour time" />
              <code className="text-micro text-fg-secondary">value: {typedTime24 || "(empty)"}</code>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-caption font-semibold text-fg-body">TimeInput (12h + seconds)</span>
              <TimeInput
                value={typedTime12}
                onValueChange={setTypedTime12}
                hourCycle={12}
                showSeconds
                clearable
                aria-label="12-hour time with seconds"
              />
              <code className="text-micro text-fg-secondary">value: {typedTime12 || "(empty)"}</code>
            </div>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="DateTimePicker & DateRangePicker"
        description="Read-only popover pickers storing plain wall-clock ISO strings."
        components={["DateTimePicker", "DateRangePicker"]}
        docsId="patterns-datetimepicker--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-caption font-semibold text-fg-body">DateTimePicker (date + time)</span>
            <DateTimePicker
              mode="datetime"
              value={dateTime}
              onValueChange={setDateTime}
              clearable
              aria-label="Scheduled release"
            />
            <code className="text-micro text-fg-secondary">value: {dateTime || "(empty)"}</code>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-caption font-semibold text-fg-body">DateRangePicker</span>
            <DateRangePicker value={pickerRange} onValueChange={setPickerRange} aria-label="Reporting period" />
            <code className="text-micro text-fg-secondary">
              value: {pickerRange.start || "—"} → {pickerRange.end || "—"}
            </code>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="Calendar — Single & Range"
        description="Inline month calendars with full keyboard navigation and RTL arrow mirroring."
        components={["Calendar"]}
        docsId="patterns-calendar--docs"
        span={2}
      >
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-caption font-semibold text-fg-body">Single day: {singleDay}</span>
            <div className="rounded-lg border border-line bg-surface p-2">
              <Calendar value={singleDay} onValueChange={setSingleDay} aria-label="Single date calendar" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-caption font-semibold text-fg-body">
              Range: {range.start} → {range.end || "..."}
            </span>
            <div className="rounded-lg border border-line bg-surface p-2">
              <Calendar mode="range" value={range} onValueChange={setRange} aria-label="Date range calendar" />
            </div>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="MonthPicker & YearPicker"
        description="Compact grids for billing months (`yyyy-MM`) and fiscal years in decades."
        components={["MonthPicker", "YearPicker"]}
        docsId="patterns-monthpicker--docs"
        span={2}
      >
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-caption font-semibold text-fg-body">Billing month: {month}</span>
            <MonthPicker value={month} onValueChange={setMonth} aria-label="Billing month" />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-caption font-semibold text-fg-body">Fiscal year: {year ?? "none"}</span>
            <YearPicker value={year} onValueChange={setYear} aria-label="Fiscal year" />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}
