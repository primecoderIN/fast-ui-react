import { useForm, useWatch } from "react-hook-form";
import { Button, useAppToast, type DateRangeValue } from "@/design-system";
import {
  FormAutocompleteField,
  FormCardChoiceField,
  FormCascaderField,
  FormCheckboxField,
  FormCheckboxGroupField,
  FormChipGroupField,
  FormColorField,
  FormComboboxField,
  FormCurrencyField,
  FormDateInputField,
  FormDateRangeField,
  FormDateTimeField,
  FormFileUploadField,
  FormMaskedField,
  FormMentionsField,
  FormMultiSelectField,
  FormNumberField,
  FormPasswordField,
  FormPhoneField,
  FormRadioGroupField,
  FormRatingField,
  FormSelectField,
  FormSliderField,
  FormSwitchField,
  FormTagsInputField,
  FormTextAreaField,
  FormTextField,
  FormTimeInputField,
  FormTransferListField,
  FormTreeSelectField,
} from "@/design-system/forms";
import { DemoCard } from "../DemoCard";
import {
  AUTOCOMPLETE_SUGGESTIONS,
  CASCADER_LABELS,
  CASCADER_OPTIONS,
  CHANNEL_OPTIONS,
  CHIP_ITEMS,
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
  TRANSFER_ITEMS,
  TRANSFER_LABELS,
  TREE_SELECT_OPTIONS,
} from "../demo-data";

interface AllFormsValues {
  name: string;
  password: string;
  budget: number | null;
  bio: string;
  postalCode: string;
  role: string;
  agree: boolean;
  channels: string[];
  notifications: boolean;
  delivery: string;
  plan: string;
  topics: string[];
  phone: string;
  seats: number | null;
  volume: number;
  rating: number;
  brandColor: string;
  framework: string;
  componentQuery: string;
  targets: string[];
  tags: string[];
  invoiceDate: string;
  startTime: string;
  scheduleAt: string;
  stayRange: DateRangeValue;
  department: string | null;
  region: string[];
  attachments: File[];
  permissions: string[];
  mentions: string;
}

const DEFAULT_VALUES: AllFormsValues = {
  name: "Northwind Platform",
  password: "FastUI#2026",
  budget: 1450.5,
  bio: "Unified multi-tenant workspace.",
  postalCode: "94107-1234",
  role: "design",
  agree: true,
  channels: ["email"],
  notifications: true,
  delivery: "express",
  plan: "growth",
  topics: ["accessible", "dark"],
  phone: "+14155550101",
  seats: 25,
  volume: 70,
  rating: 5,
  brandColor: "#00c5c1",
  framework: "nextjs",
  componentQuery: "DataTable",
  targets: ["nextjs", "vite"],
  tags: ["react-19", "wcag-aa"],
  invoiceDate: "2026-10-24",
  startTime: "09:30",
  scheduleAt: "2026-10-24T14:00",
  stayRange: { start: "2026-10-08", end: "2026-10-14" },
  department: "ds",
  region: ["us", "ca", "sf"],
  attachments: [],
  permissions: ["read", "export"],
  mentions: "Ping @Ada Lovelace before shipping.",
};

export function ReactHookFormSection() {
  const toast = useAppToast();
  const { control, handleSubmit, reset } = useForm<AllFormsValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const watched = useWatch({ control });

  const serializableState = {
    ...watched,
    attachments: (watched.attachments ?? []).map((file) => file.name),
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        void handleSubmit(() => {
          toast.success("All 30 react-hook-form fields validated!", { tone: "brand" });
        })(event);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 shadow-card">
        <div className="text-body-sm text-fg-secondary">
          All <strong className="text-fg">30</strong> <code className="font-mono text-fg">/forms</code> fields below
          share one live <code className="font-mono text-fg">react-hook-form</code> instance.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="small" onClick={() => reset(DEFAULT_VALUES)}>
            Reset form
          </Button>
          <Button type="submit" variant="primary" size="small">
            Validate &amp; Submit all 30 fields
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <DemoCard
          title="Text, Password, Currency, Masked & Select"
          components={[
            "FormTextField",
            "FormPasswordField",
            "FormCurrencyField",
            "FormTextAreaField",
            "FormMaskedField",
            "FormSelectField",
          ]}
          entry="/forms"
          docsId="guides-forms--docs"
        >
          <div className="flex flex-col gap-3.5">
            <FormTextField control={control} name="name" label="Project name" rules={{ required: "Required" }} />
            <FormPasswordField control={control} name="password" label="Account password" />
            <FormCurrencyField control={control} name="budget" label="Monthly budget" currency="USD" locale="en-US" />
            <FormMaskedField control={control} name="postalCode" label="Postal code" mask="99999-9999" />
            <FormSelectField control={control} name="role" label="Owner role" options={ROLE_OPTIONS} />
            <FormTextAreaField control={control} name="bio" label="Summary" rows={2} />
          </div>
        </DemoCard>

        <DemoCard
          title="Checkbox, CheckboxGroup, Switch, Radio & Chips"
          components={[
            "FormCheckboxField",
            "FormCheckboxGroupField",
            "FormSwitchField",
            "FormRadioGroupField",
            "FormChipGroupField",
          ]}
          entry="/forms"
          docsId="patterns-form-fields-formcheckboxgroupfield--docs"
        >
          <div className="flex flex-col gap-4">
            <FormCheckboxField control={control} name="agree" label="Enable strict accessibility checks" />
            <FormSwitchField control={control} name="notifications" label="Send email digest" />
            <FormCheckboxGroupField control={control} name="channels" label="Channels" options={CHANNEL_OPTIONS} />
            <FormRadioGroupField
              control={control}
              name="delivery"
              label="Delivery"
              layout="horizontal"
              options={DELIVERY_OPTIONS}
            />
            <FormChipGroupField control={control} name="topics" label="Highlights" multiple items={CHIP_ITEMS} />
          </div>
        </DemoCard>

        <DemoCard
          title="CardChoice Bound Field"
          components={["FormCardChoiceField"]}
          entry="/forms"
          docsId="patterns-form-fields-formcardchoicefield--docs"
          span={2}
        >
          <FormCardChoiceField
            control={control}
            name="plan"
            label="Subscription tier"
            columns={3}
            options={PLAN_CARD_OPTIONS}
          />
        </DemoCard>

        <DemoCard
          title="Phone, Number, Slider, Rating & Color"
          components={["FormPhoneField", "FormNumberField", "FormSliderField", "FormRatingField", "FormColorField"]}
          entry="/forms"
          docsId="patterns-form-fields-formnumberfield--docs"
        >
          <div className="flex flex-col gap-4">
            <FormPhoneField
              control={control}
              name="phone"
              label="Contact phone"
              countries={PHONE_COUNTRIES}
              defaultDialCode="+1"
              labels={PHONE_LABELS}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormNumberField control={control} name="seats" label="Seats" min={1} max={200} labels={NUMBER_LABELS} />
              <FormColorField
                control={control}
                name="brandColor"
                label="Brand colour"
                swatches={COLOR_SWATCHES}
                labels={COLOR_LABELS}
              />
            </div>
            <FormSliderField control={control} name="volume" label="Rollout %" min={0} max={100} />
            <FormRatingField
              control={control}
              name="rating"
              label="Confidence rating"
              getValueLabel={(v, max) => `${String(v)} of ${String(max)} stars`}
            />
          </div>
        </DemoCard>

        <DemoCard
          title="Combobox, Autocomplete, MultiSelect & TagsInput"
          components={["FormComboboxField", "FormAutocompleteField", "FormMultiSelectField", "FormTagsInputField"]}
          entry="/forms"
          docsId="patterns-form-fields-formcomboboxfield--docs"
        >
          <div className="flex flex-col gap-3.5">
            <FormComboboxField
              control={control}
              name="framework"
              label="Framework"
              options={FRAMEWORK_OPTIONS}
              noMatchesLabel="No frameworks match"
            />
            <FormAutocompleteField
              control={control}
              name="componentQuery"
              label="Quick component lookup"
              suggestions={AUTOCOMPLETE_SUGGESTIONS}
            />
            <FormMultiSelectField
              control={control}
              name="targets"
              label="Build targets"
              options={FRAMEWORK_OPTIONS}
              labels={MULTI_SELECT_LABELS}
            />
            <FormTagsInputField control={control} name="tags" label="Tags" labels={TAGS_INPUT_LABELS} />
          </div>
        </DemoCard>

        <DemoCard
          title="DateInput, TimeInput, DateTime & DateRange"
          components={["FormDateInputField", "FormTimeInputField", "FormDateTimeField", "FormDateRangeField"]}
          entry="/forms"
          docsId="patterns-form-fields-formdateinputfield--docs"
        >
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormDateInputField control={control} name="invoiceDate" label="Invoice date" clearable />
              <FormTimeInputField control={control} name="startTime" label="Start time" clearable />
            </div>
            <FormDateTimeField
              control={control}
              name="scheduleAt"
              label="Scheduled deployment"
              mode="datetime"
              clearable
            />
            <FormDateRangeField control={control} name="stayRange" label="Maintenance window" />
          </div>
        </DemoCard>

        <DemoCard
          title="TreeSelect, Cascader, FileUpload, TransferList & Mentions"
          components={[
            "FormTreeSelectField",
            "FormCascaderField",
            "FormFileUploadField",
            "FormTransferListField",
            "FormMentionsField",
          ]}
          entry="/forms"
          docsId="patterns-form-fields-formcascaderfield--docs"
        >
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormTreeSelectField
                control={control}
                name="department"
                label="Team"
                options={TREE_SELECT_OPTIONS}
                noMatchesLabel="No teams match"
              />
              <FormCascaderField
                control={control}
                name="region"
                label="Region"
                options={CASCADER_OPTIONS}
                labels={CASCADER_LABELS}
              />
            </div>
            <FormFileUploadField
              control={control}
              name="attachments"
              label="Attachments"
              labels={FILE_UPLOAD_LABELS}
              multiple
            />
            <FormTransferListField
              control={control}
              name="permissions"
              label="Role permissions"
              items={TRANSFER_ITEMS}
              labels={TRANSFER_LABELS}
              listHeight={130}
            />
            <FormMentionsField
              control={control}
              name="mentions"
              label="Mentions note"
              suggestions={MENTION_SUGGESTIONS}
              rows={2}
            />
          </div>
        </DemoCard>
      </div>

      <details className="rounded-lg border border-line bg-surface p-4 shadow-card">
        <summary className="cursor-pointer text-body-sm font-semibold text-fg">
          Inspect live react-hook-form JSON state
        </summary>
        <pre className="m-0 mt-3 max-h-64 overflow-auto rounded-md border border-line-subtle bg-faint p-3 font-mono text-micro text-fg-secondary">
          {JSON.stringify(serializableState, null, 2)}
        </pre>
      </details>
    </form>
  );
}
