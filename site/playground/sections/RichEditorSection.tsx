import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, useAppToast } from "@/design-system";
import { RichTextEditor } from "@/design-system/editor";
import { FormRichTextField } from "@/design-system/editor-forms";
import { DemoCard } from "../DemoCard";
import { EDITOR_LABELS } from "../demo-data";

interface EditorFormValues {
  releaseNotes: string;
}

export function RichEditorSection() {
  const toast = useAppToast();
  const [html, setHtml] = useState(
    "<p>Edit <strong>formatted</strong> content with <em>bold</em>, <em>italic</em>, headings, lists, and links.</p>",
  );

  const { control, handleSubmit } = useForm<EditorFormValues>({
    defaultValues: {
      releaseNotes: "<p>182 components &amp; 29 hooks shipped in <strong>v2.0.0</strong>.</p>",
    },
  });
  const formHtml = useWatch({ control, name: "releaseNotes" });

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="RichTextEditor (/editor)"
        description="TipTap-powered rich text editor isolated to its own optional entry point."
        components={["RichTextEditor"]}
        entry="/editor"
        docsId="patterns-richtexteditor--docs"
      >
        <div className="flex flex-col gap-3">
          <RichTextEditor
            aria-label="Standalone rich text editor"
            value={html}
            onValueChange={setHtml}
            labels={EDITOR_LABELS}
            minHeight={130}
          />
          <code className="block max-h-24 overflow-auto rounded-md border border-line-subtle bg-faint p-2 font-mono text-micro text-fg-secondary">
            {html}
          </code>
        </div>
      </DemoCard>

      <DemoCard
        title="FormRichTextField (/editor-forms)"
        description="RichTextEditor wrapped in FieldFrame and bound to react-hook-form."
        components={["FormRichTextField"]}
        entry="/editor-forms"
        docsId="patterns-form-fields-formrichtextfield--docs"
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            void handleSubmit(() => {
              toast.success("Release notes submitted!", { tone: "brand" });
            })(event);
          }}
        >
          <FormRichTextField
            control={control}
            name="releaseNotes"
            label="Release notes"
            hint="Bound via react-hook-form Controller."
            labels={EDITOR_LABELS}
            minHeight={130}
            rules={{ required: "Enter release notes" }}
          />
          <div className="flex items-center justify-between gap-2">
            <Button type="submit" variant="primary" size="small">
              Validate &amp; Submit
            </Button>
            <span className="truncate font-mono text-micro text-fg-tertiary">{formHtml.length} chars HTML</span>
          </div>
        </form>
      </DemoCard>
    </div>
  );
}
