import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Pagination, type PaginationLabels } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const LABELS: PaginationLabels = {
  navigation: "Pagination",
  previous: "Previous",
  next: "Next",
  pageSize: "Rows per page",
  page: (page) => `Page ${page}`,
  summary: ({ from, to, total }) => `Showing ${from}–${to} of ${total}`,
};

const meta = {
  title: "Patterns/Pagination",
  component: Pagination,
  args: {
    page: 1,
    pageSize: 20,
    totalItems: 250,
    onPageChange: fn(),
    onPageSizeChange: fn(),
    pageSizeOptions: [20, 50, 100],
    labels: LABELS,
  },
  // Controlled: the story keeps the page and the page size.
  render: function Render({ page: initialPage, pageSize: initialSize, onPageChange, onPageSizeChange, ...args }) {
    const [page, setPage] = useState(initialPage);
    const [pageSize, setPageSize] = useState(initialSize);
    return (
      <Pagination
        {...args}
        page={page}
        pageSize={pageSize}
        onPageChange={(next) => {
          setPage(next);
          onPageChange(next);
        }}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
          onPageSizeChange?.(next);
        }}
      />
    );
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Page numbers with gaps, Previous and Next, a page-size select and the range in view. The design system
 * has no i18n: every text comes in `labels`, the page and summary texts as functions.
 */
export const Playground: Story = {};

/** Without `onPageSizeChange` and `pageSizeOptions` there is no page-size select. */
export const WithoutPageSize: Story = {
  args: { onPageSizeChange: undefined, pageSizeOptions: undefined, totalItems: 64 },
};

/** Tab moves through Previous, the page numbers and Next, and Enter activates one. The current page is marked `aria-current`, the range in view is announced when it changes, and Previous and Next are disabled at the ends. The chevrons mirror in right to left. */
export const Keyboard: Story = {
  ...keyboardFocus('[aria-current="page"]'),
};

/** A page number and Next move the current page and the range in view; a new page size starts again at page 1. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const pager = within(canvas.getByRole("navigation", { name: "Pagination" }));
    await expect(pager.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pager.getByRole("button", { name: "Page 2" }));
    await expect(pager.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2);

    await userEvent.click(pager.getByRole("button", { name: "Next" }));
    await expect(pager.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Showing 41–60 of 250")).toBeVisible();

    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Rows per page" }), "50");
    await expect(args.onPageSizeChange).toHaveBeenLastCalledWith(50);
    await expect(pager.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
  },
};

/**
 * At the last page Next is `aria-disabled` rather than `disabled`: the focus stays on it instead of dropping to the
 * page, and Enter on it does nothing.
 */
export const EndInteractions: Story = {
  tags: ["!autodocs"],
  args: { totalItems: 40 },
  play: async ({ canvas, userEvent, args }) => {
    const next = within(canvas.getByRole("navigation", { name: "Pagination" })).getByRole("button", { name: "Next" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenLastCalledWith(2);
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);
  },
};

/** Each bar of the EdgeCases story: its name, page, page size and total. */
const EDGE_CASES = [
  { name: "Last page", page: 13, pageSize: 20, totalItems: 250 },
  { name: "Middle page", page: 5, pageSize: 20, totalItems: 180 },
  { name: "One page hidden", page: 4, pageSize: 20, totalItems: 180 },
  { name: "No items", page: 1, pageSize: 20, totalItems: 0 },
  { name: "Page past the end", page: 99, pageSize: 20, totalItems: 64 },
] as const;

/** The page numbers a bar shows, in order. */
const pageNumbers = (bar: HTMLElement) =>
  within(bar)
    .getAllByRole("button", { name: /^Page \d+$/ })
    .map((button) => Number(button.textContent));

/**
 * The ends of the range: Next is disabled on the last page, an empty list shows "0–0 of 0" on a single page,
 * and a page past the end shows the last one. The first, current and last pages always show, the current
 * page with a neighbour on each side, and a gap that would hide a single page shows that page instead.
 */
export const EdgeCases: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex flex-col gap-4">
      {EDGE_CASES.map(({ name, ...props }) => (
        <Pagination key={name} {...props} onPageChange={fn()} labels={{ ...LABELS, navigation: name }} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = (name: string) => canvas.getByRole("navigation", { name });

    const last = within(bar("Last page"));
    await expect(last.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
    await expect(last.getByRole("button", { name: "Previous" })).not.toHaveAttribute("aria-disabled");
    await expect(pageNumbers(bar("Last page"))).toEqual([1, 12, 13]);

    await expect(pageNumbers(bar("Middle page"))).toEqual([1, 4, 5, 6, 9]);
    await expect(pageNumbers(bar("One page hidden"))).toEqual([1, 2, 3, 4, 5, 9]);

    const empty = within(bar("No items"));
    await expect(pageNumbers(bar("No items"))).toEqual([1]);
    await expect(empty.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
    await expect(empty.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByText("Showing 0–0 of 0")).toBeVisible();

    await expect(within(bar("Page past the end")).getByRole("button", { name: "Page 4" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByText("Showing 61–64 of 64")).toBeVisible();
  },
};
