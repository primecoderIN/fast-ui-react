import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Building2, Rocket, ShieldCheck, Truck } from "lucide-react";
import { CardChoice, StatusBadge, type CardChoiceOption } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const PLANS: readonly CardChoiceOption[] = [
  {
    value: "starter",
    title: "Starter",
    description: "Up to 5 team members and core reporting.",
    icon: <Rocket />,
    badge: "$19/mo",
  },
  {
    value: "growth",
    title: "Growth",
    description: "Unlimited workspaces, SSO and audit logs.",
    icon: <Building2 />,
    badge: <StatusBadge tone="success">Popular</StatusBadge>,
  },
  {
    value: "enterprise",
    title: "Enterprise",
    description: "Dedicated infrastructure and custom SLA.",
    icon: <ShieldCheck />,
    badge: "Custom",
    disabled: true,
  },
];

const ADDONS: readonly CardChoiceOption[] = [
  {
    value: "priority",
    title: "Priority shipping",
    description: "Delivered in 1–2 business days.",
    icon: <Truck />,
    badge: "+$12",
  },
  {
    value: "insurance",
    title: "Parcel protection",
    description: "Full replacement for damaged items.",
    icon: <ShieldCheck />,
    badge: "+$5",
  },
];

const meta = {
  title: "Patterns/CardChoice",
  component: CardChoice,
  args: {
    options: PLANS,
    value: "growth",
    onValueChange: () => {},
    columns: 1,
    "aria-label": "Subscription plan",
  },
  render: function Render(args) {
    const [value, setValue] = useState(typeof args.value === "string" ? args.value : "growth");
    return (
      <div className="max-w-160">
        <CardChoice
          options={args.options}
          columns={args.columns}
          disabled={args.disabled}
          invalid={args.invalid}
          aria-label={args["aria-label"]}
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
} satisfies Meta<typeof CardChoice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Single-choice cards built on Base UI RadioGroup. */
export const Playground: Story = {};

/** Multi-column grid layout (`columns={3}`) for plan comparisons. */
export const ThreeColumns: Story = {
  args: { columns: 3 },
  render: function Render(args) {
    const [value, setValue] = useState("starter");
    return (
      <div className="max-w-210">
        <CardChoice
          options={args.options}
          columns={3}
          aria-label="Subscription plan"
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
};

/** Multiple selection mode built on Base UI CheckboxGroup. */
export const Multiple: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string[]>(["priority"]);
    return (
      <div className="max-w-140">
        <CardChoice
          multiple
          columns={2}
          options={ADDONS}
          value={selected}
          onValueChange={setSelected}
          aria-label="Order add-ons"
        />
      </div>
    );
  },
};

/** Arrow keys move and select in single mode; Tab and Space toggle in multiple mode. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** Verifies single-choice radio interaction and multiple-choice checkbox toggling. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [plan, setPlan] = useState("starter");
    const [addons, setAddons] = useState<string[]>([]);
    return (
      <div className="flex max-w-140 flex-col gap-6">
        <CardChoice options={PLANS} value={plan} onValueChange={setPlan} aria-label="Subscription plan" />
        <CardChoice multiple options={ADDONS} value={addons} onValueChange={setAddons} aria-label="Order add-ons" />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const starter = canvas.getByRole("radio", { name: /Starter/ });
    const growth = canvas.getByRole("radio", { name: /Growth/ });
    await expect(starter).toBeChecked();
    await userEvent.click(growth);
    await expect(growth).toBeChecked();
    await expect(starter).not.toBeChecked();

    const priority = canvas.getByRole("checkbox", { name: /Priority shipping/ });
    const insurance = canvas.getByRole("checkbox", { name: /Parcel protection/ });
    await userEvent.click(priority);
    await userEvent.click(insurance);
    await expect(priority).toBeChecked();
    await expect(insurance).toBeChecked();
  },
};
