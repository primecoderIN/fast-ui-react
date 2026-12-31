import { useId, useState } from "react";
import { CreditCard } from "lucide-react";
import {
  Autocomplete,
  CardChoice,
  Cascader,
  CheckboxBox,
  CheckboxField,
  CheckboxGroupField,
  ColorPicker,
  Combobox,
  CurrencyField,
  EditableText,
  FieldFrame,
  FileUpload,
  InlineError,
  MaskedTextField,
  MentionsInput,
  MultiSelect,
  NumberField,
  OtpInput,
  PasswordField,
  PhoneField,
  RadioGroupField,
  Rating,
  SearchInput,
  SelectField,
  Slider,
  SwitchField,
  TagsInput,
  TextAreaField,
  TextField,
  TreeSelect,
  useAppToast,
} from "@/design-system";
import { DemoCard } from "../DemoCard";
import {
  AUTOCOMPLETE_SUGGESTIONS,
  CASCADER_LABELS,
  CASCADER_OPTIONS,
  CHANNEL_OPTIONS,
  COLOR_LABELS,
  COLOR_SWATCHES,
  DELIVERY_OPTIONS,
  FILE_UPLOAD_LABELS,
  FRAMEWORK_OPTIONS,
  MENTION_SUGGESTIONS,
  MULTI_SELECT_LABELS,
  NUMBER_LABELS,
  PHONE_COUNTRIES,
  PHONE_LABELS,
  PLAN_CARD_OPTIONS,
  ROLE_OPTIONS,
  TAGS_INPUT_LABELS,
  TREE_SELECT_OPTIONS,
} from "../demo-data";

export function FormsPlainSection() {
  const toast = useAppToast();
  const customFieldLabelId = useId();
  const bareCheckboxLabelId = useId();

  const [text, setText] = useState("Acme Operations");
  const [password, setPassword] = useState("FastUI#2026");
  const [amount, setAmount] = useState<number | null>(2450.75);
  const [notes, setNotes] = useState("Multi-tenant dashboard with instant light/dark and RTL support.");
  const [cardMask, setCardMask] = useState("4111 2222 3333 4444");
  const [role, setRole] = useState("design");
  const [bareChecked, setBareChecked] = useState(true);
  const [agreed, setAgreed] = useState(true);
  const [channels, setChannels] = useState<string[]>(["email", "webhook"]);
  const [enabled, setEnabled] = useState(true);
  const [delivery, setDelivery] = useState("express");
  const [plan, setPlan] = useState("growth");
  const [addons, setAddons] = useState<string[]>(["starter"]);
  const [phone, setPhone] = useState("+14155550199");
  const [seats, setSeats] = useState<number | null>(12);
  const [sliderVal, setSliderVal] = useState(64);
  const [rangeVal, setRangeVal] = useState<number[]>([20, 80]);
  const [rating, setRating] = useState(4);
  const [otp, setOtp] = useState("4829");
  const [color, setColor] = useState("#00c5c1");
  const [search, setSearch] = useState("");
  const [framework, setFramework] = useState("nextjs");
  const [autoVal, setAutoVal] = useState("Date");
  const [multi, setMulti] = useState<string[]>(["nextjs", "vite"]);
  const [tags, setTags] = useState<string[]>(["react-19", "base-ui", "tailwind-4"]);
  const [teamId, setTeamId] = useState<string | null>("ds");
  const [region, setRegion] = useState<string[]>(["us", "ca", "sf"]);
  const [files, setFiles] = useState<File[]>([]);
  const [mentionText, setMentionText] = useState("Assigning @Ada Lovelace to review the rollout.");
  const [editableTitle, setEditableTitle] = useState("Click to edit this project title");

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="TextField, PasswordField, CurrencyField, TextAreaField & MaskedTextField"
        description="Text, password policy meter, Intl currency formatting, multiline area, and pattern masks."
        components={["TextField", "PasswordField", "CurrencyField", "TextAreaField", "MaskedTextField"]}
        docsId="patterns-passwordfield--docs"
      >
        <div className="flex flex-col gap-3.5">
          <TextField
            label="Workspace name"
            value={text}
            onValueChange={setText}
            successMessage={text.trim().length >= 3 ? "Looks good" : undefined}
            errorMessage={text.trim().length < 3 ? "Enter at least 3 characters" : undefined}
          />
          <PasswordField label="Account password" value={password} onValueChange={setPassword} />
          <CurrencyField
            label="Monthly budget"
            value={amount}
            onValueChange={setAmount}
            currency="USD"
            locale="en-US"
          />
          <MaskedTextField
            label="Card number"
            mask="9999 9999 9999 9999"
            value={cardMask}
            onValueChange={setCardMask}
            contentBefore={<CreditCard aria-hidden="true" className="size-4 text-fg-tertiary" />}
          />
          <TextAreaField label="Description" value={notes} onValueChange={setNotes} rows={2} />
        </div>
      </DemoCard>

      <DemoCard
        title="Select, Switch, Checkbox & Radio Fields"
        description="Single select, switch, bare CheckboxBox, CheckboxField, CheckboxGroupField, and RadioGroupField."
        components={[
          "SelectField",
          "SwitchField",
          "CheckboxBox",
          "CheckboxField",
          "CheckboxGroupField",
          "RadioGroupField",
        ]}
        docsId="patterns-form-fields-checkboxgroupfield--docs"
      >
        <div className="flex flex-col gap-4">
          <SelectField label="Primary role" value={role} onValueChange={setRole} options={ROLE_OPTIONS} />
          <SwitchField label="Automatic dark mode sync" checked={enabled} onCheckedChange={setEnabled} />
          <div className="flex flex-wrap items-center gap-4">
            <CheckboxField label="Accept terms of service" checked={agreed} onCheckedChange={setAgreed} />
            <span className="inline-flex items-center gap-2 text-body-sm text-fg-body">
              <CheckboxBox
                checked={bareChecked}
                onCheckedChange={setBareChecked}
                aria-labelledby={bareCheckboxLabelId}
              />
              <span id={bareCheckboxLabelId}>Bare CheckboxBox</span>
            </span>
          </div>
          <CheckboxGroupField
            label="Notification channels"
            options={CHANNEL_OPTIONS}
            value={channels}
            onValueChange={setChannels}
          />
          <RadioGroupField
            label="Delivery speed"
            layout="horizontal"
            options={DELIVERY_OPTIONS}
            value={delivery}
            onValueChange={setDelivery}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="CardChoice — Single & Multiple"
        description="Rich option cards on Base UI RadioGroup (single) and CheckboxGroup (multiple)."
        components={["CardChoice"]}
        docsId="patterns-cardchoice--docs"
        span={2}
      >
        <div className="flex flex-col gap-5">
          <CardChoice
            aria-label="Subscription plan"
            columns={3}
            options={PLAN_CARD_OPTIONS}
            value={plan}
            onValueChange={setPlan}
          />
          <CardChoice
            multiple
            aria-label="Additional plans"
            columns={3}
            options={PLAN_CARD_OPTIONS}
            value={addons}
            onValueChange={setAddons}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="Phone, Number, Slider, Rating, OTP & Color"
        description="Specialized structured inputs with full keyboard support."
        components={["PhoneField", "NumberField", "Slider", "Rating", "OtpInput", "ColorPicker"]}
        docsId="patterns-numberfield--docs"
      >
        <div className="flex flex-col gap-4">
          <PhoneField
            label="Support phone"
            value={phone}
            onValueChange={setPhone}
            countries={PHONE_COUNTRIES}
            defaultDialCode="+1"
            labels={PHONE_LABELS}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldFrame label="Team seats" invalid={false}>
              <NumberField
                aria-label="Team seats"
                value={seats}
                onValueChange={setSeats}
                min={1}
                max={500}
                labels={NUMBER_LABELS}
              />
            </FieldFrame>
            <FieldFrame label="Brand swatch" invalid={false} triggerLabel>
              <ColorPicker
                aria-label="Brand swatch"
                value={color}
                onValueChange={setColor}
                swatches={COLOR_SWATCHES}
                labels={COLOR_LABELS}
              />
            </FieldFrame>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-caption font-semibold text-fg-body">Single slider: {sliderVal}%</span>
              <Slider aria-label="Percentage" value={sliderVal} onValueChange={setSliderVal} min={0} max={100} />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-caption font-semibold text-fg-body">
                Range: {rangeVal[0]}–{rangeVal[1]}
              </span>
              <Slider
                aria-label="Price range"
                thumbLabels={["Min", "Max"]}
                value={rangeVal}
                onValueChange={setRangeVal}
                min={0}
                max={100}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Rating
              aria-label="Satisfaction rating"
              value={rating}
              onValueChange={setRating}
              getValueLabel={(v, max) => `${String(v)} of ${String(max)} stars`}
            />
            <OtpInput
              label="Verification code"
              length={4}
              value={otp}
              onValueChange={setOtp}
              getDigitLabel={(pos, total) => `Digit ${String(pos)} of ${String(total)}`}
            />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="Search, Combobox, Autocomplete, MultiSelect & TagsInput"
        description="Filterable search, option pickers, suggestions, and removable tag lists."
        components={["SearchInput", "Combobox", "Autocomplete", "MultiSelect", "TagsInput"]}
        docsId="patterns-combobox--docs"
      >
        <div className="flex flex-col gap-3.5">
          <SearchInput
            aria-label="Search sample records"
            clearLabel="Clear search"
            placeholder="Type to test SearchInput..."
            value={search}
            onValueChange={setSearch}
          />
          <Combobox
            aria-label="Framework"
            placeholder="Pick a framework..."
            options={FRAMEWORK_OPTIONS}
            value={framework}
            onValueChange={setFramework}
            noMatchesLabel="No frameworks found"
          />
          <Autocomplete
            aria-label="Component suggestion"
            placeholder="Type e.g. Date..."
            suggestions={AUTOCOMPLETE_SUGGESTIONS}
            value={autoVal}
            onValueChange={setAutoVal}
          />
          <MultiSelect
            aria-label="Target environments"
            placeholder="Choose environments..."
            options={FRAMEWORK_OPTIONS}
            value={multi}
            onValueChange={setMulti}
            labels={MULTI_SELECT_LABELS}
          />
          <TagsInput
            aria-label="Keywords"
            placeholder="Type a tag and press Enter..."
            value={tags}
            onValueChange={setTags}
            labels={TAGS_INPUT_LABELS}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="TreeSelect, Cascader, FileUpload & MentionsInput"
        description="Hierarchical selectors, drag-and-drop file chooser, and @mention autocomplete."
        components={["TreeSelect", "Cascader", "FileUpload", "MentionsInput"]}
        docsId="patterns-cascader--docs"
      >
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TreeSelect
              aria-label="Department"
              placeholder="Choose team..."
              options={TREE_SELECT_OPTIONS}
              value={teamId}
              onValueChange={setTeamId}
              noMatchesLabel="No departments match"
            />
            <Cascader
              aria-label="Region"
              placeholder="Country / State / City"
              options={CASCADER_OPTIONS}
              value={region}
              onValueChange={setRegion}
              labels={CASCADER_LABELS}
            />
          </div>
          <FileUpload
            aria-label="Attachments"
            value={files}
            onValueChange={setFiles}
            multiple
            labels={FILE_UPLOAD_LABELS}
            description="PNG, PDF or CSV up to 10 MB."
          />
          <MentionsInput
            aria-label="Activity note"
            value={mentionText}
            onValueChange={setMentionText}
            suggestions={MENTION_SUGGESTIONS}
            placeholder="Type @ to mention a teammate..."
            rows={2}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="EditableText, FieldFrame & InlineError"
        description="Click-to-edit inline text, reusable field shell, and inline error recovery banner."
        components={["EditableText", "FieldFrame", "InlineError"]}
        docsId="patterns-editabletext--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-md border border-line-subtle bg-faint p-3">
            <EditableText
              value={editableTitle}
              onValueChange={setEditableTitle}
              editLabel="Edit project title"
              size="large"
            />
          </div>

          <FieldFrame
            label="Custom control inside FieldFrame"
            labelId={customFieldLabelId}
            hint="FieldFrame connects labels, hints, and errors to any custom input."
            invalid={false}
          >
            <div
              aria-labelledby={customFieldLabelId}
              className="rounded-md border border-line bg-faint px-3 py-2 text-body-sm text-fg-secondary"
            >
              Any custom control renders cleanly inside <code className="font-mono text-fg">FieldFrame</code>.
            </div>
          </FieldFrame>

          <InlineError
            message="Could not sync latest workspace permissions."
            retryLabel="Retry"
            onRetry={() => toast.info("Retrying request...", { tone: "brand" })}
          />
        </div>
      </DemoCard>
    </div>
  );
}
