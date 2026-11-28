import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, waitFor } from "storybook/test";
import { FileUpload, type FileUploadStatus } from "@/design-system";
import { keyboardFocus } from "../keyboard";

// Files made once, so a story's `statuses` and its `value` hold the same objects.
const NOTES = new File(["hello world"], "notes.txt", { type: "text/plain", lastModified: 1 });
const PHOTO = new File([new Uint8Array(2048)], "photo.png", { type: "image/png", lastModified: 2 });
const MORE_NOTES = new File(["more"], "notes2.txt", { type: "text/plain", lastModified: 5 });
const STATUSES: ReadonlyMap<File, FileUploadStatus> = new Map([
  [PHOTO, { progress: 40 }],
  [NOTES, { error: "Upload failed. Try again." }],
]);

/** What a person's chooser or drop hands over: the files, as the browser would. */
const choose = async (canvasElement: HTMLElement, files: File[]) => {
  const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("No file input");
  await fireEvent.change(input, { target: { files } });
};

/** Drops files on the drop area as a pointer does. */
const drop = (area: HTMLElement, files: File[]) => {
  // Chromium builds a drag event only from a real DataTransfer.
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  // Dispatched by hand: Testing Library's fireEvent copies a drag's payload and would empty the files.
  area.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
};

// Controlled: the story keeps the files and prints their names under the upload.
const meta = {
  title: "Patterns/FileUpload",
  component: FileUpload,
  args: {
    value: [],
    onValueChange: fn(),
    onReject: fn(),
    "aria-label": "Attachments",
    description: "Any file, up to 5 MB",
    labels: { drop: "Drag files here or", browse: "Browse files", remove: (name: string) => `Remove ${name}` },
    locale: "en",
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly File[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <FileUpload
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value.map((file) => file.name))}</code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Each file shows its name and size and a button that removes it. */
export const WithFiles: Story = {
  args: { value: [NOTES, PHOTO], multiple: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByText("11B")).toBeVisible();
    await expect(canvas.getByText("2kB")).toBeVisible();
  },
};

/**
 * The app reports progress and errors by file; a bar is named by its file. An error is an alert, so it is announced
 * when the app sets it, and it describes the file's Remove button.
 */
export const WithStatuses: Story = {
  args: { value: [PHOTO, NOTES], multiple: true, statuses: STATUSES },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "photo.png" })).toHaveAttribute("aria-valuenow", "40");
    await expect(canvas.getByRole("alert")).toHaveTextContent("Upload failed. Try again.");
    await expect(canvas.getByRole("button", { name: "Remove notes.txt" })).toHaveAccessibleDescription(
      "Upload failed. Try again.",
    );
  },
};

export const Invalid: Story = { args: { invalid: true } };

export const Disabled: Story = { args: { disabled: true, value: [NOTES] } };

/** Tab moves to the Browse button; Enter or Space opens the chooser. The drop is for the pointer only. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Choosing a file lists it, and its button removes it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await choose(canvasElement, [NOTES]);
    await expect(canvas.getByText("notes.txt")).toBeVisible();
    await expect(canvas.getByText('value: ["notes.txt"]')).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith([NOTES]);
    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};

/** A drop adds files the same way. */
export const DropInteractions: Story = {
  tags: ["!autodocs"],
  args: { multiple: true },
  play: async ({ canvas }) => {
    drop(canvas.getByRole("group", { name: "Attachments" }), [NOTES, PHOTO]);
    // A hand-dispatched event is flushed by React a moment later, so the list is waited for.
    await expect(await canvas.findByText('value: ["notes.txt","photo.png"]')).toBeVisible();
  },
};

/** Without `multiple`, of several files dropped at once the first is taken and the others are reported as `count`. */
export const DropOneInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, args }) => {
    drop(canvas.getByRole("group", { name: "Attachments" }), [NOTES, PHOTO]);
    await expect(await canvas.findByText('value: ["notes.txt"]')).toBeVisible();
    await expect(args.onReject).toHaveBeenCalledWith([{ file: PHOTO, reason: "count" }]);
  },
};

/**
 * Removing a file moves the focus to the next file's Remove button, else the previous one's, else the Browse
 * button, so it is not lost with the button that was pressed.
 */
export const RemoveFocusInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: [NOTES, PHOTO, MORE_NOTES], multiple: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove photo.png" }));
    await expect(canvas.getByRole("button", { name: "Remove notes2.txt" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Remove notes.txt" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("value: []")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Browse files" })).toHaveFocus();
  },
};

/**
 * With `name`, a form the browser submits itself sends the files: the upload keeps them in its hidden file input,
 * whether they were chosen or dropped.
 */
export const NativeFormInteractions: Story = {
  tags: ["!autodocs"],
  args: { multiple: true, name: "attachments" },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly File[]>(initial);
    return (
      <form aria-label="Message">
        <FileUpload
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const form = canvas.getByRole("form", { name: "Message" });
    if (!(form instanceof HTMLFormElement)) throw new Error("No form");
    const sent = () =>
      new FormData(form).getAll("attachments").map((entry) => (entry instanceof File ? entry.name : entry));

    drop(canvas.getByRole("group", { name: "Attachments" }), [NOTES, PHOTO]);
    await waitFor(() => expect(sent()).toEqual(["notes.txt", "photo.png"]));
    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await waitFor(() => expect(sent()).toEqual(["photo.png"]));
  },
};

/** Without `multiple` a new choice replaces the one before; with it, files add up and a file chosen twice is kept once. */
export const MultipleInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    await choose(canvasElement, [NOTES]);
    await choose(canvasElement, [PHOTO]);
    await expect(canvas.getByText('value: ["photo.png"]')).toBeVisible();
  },
};

export const AddingUpInteractions: Story = {
  tags: ["!autodocs"],
  args: { multiple: true },
  play: async ({ canvas, canvasElement }) => {
    await choose(canvasElement, [NOTES]);
    await choose(canvasElement, [PHOTO, NOTES]);
    await expect(canvas.getByText('value: ["notes.txt","photo.png"]')).toBeVisible();
  },
};

/** What breaks `accept`, `maxSize` or `maxFiles` is not added and is reported with the reason, for the app to word. */
export const RejectionInteractions: Story = {
  tags: ["!autodocs"],
  args: { accept: "image/*", maxSize: 1024, multiple: true, maxFiles: 1 },
  play: async ({ canvas, canvasElement, args }) => {
    const tiny = new File(["x"], "dot.png", { type: "image/png", lastModified: 3 });
    const second = new File(["y"], "dash.png", { type: "image/png", lastModified: 4 });
    await choose(canvasElement, [NOTES, PHOTO, tiny, second]);
    await expect(canvas.getByText('value: ["dot.png"]')).toBeVisible();
    await expect(args.onReject).toHaveBeenCalledWith([
      { file: NOTES, reason: "type" },
      { file: PHOTO, reason: "size" },
      { file: second, reason: "count" },
    ]);
  },
};
