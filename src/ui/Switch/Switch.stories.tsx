import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect } from "storybook/test";

import { Switch } from "./Switch";

const meta = {
  title: "Fields/Switch",
  component: Switch,
  args: { label: "Performance mode", on: false, onChange: () => {} },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-7) var(--gutter)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const On: Story = { args: { on: true } };

function Turning() {
  const [on, turn] = useState(false);
  return <Switch label="Performance mode" on={on} onChange={turn} />;
}

export const Turned: Story = {
  render: () => <Turning />,
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole("switch", { name: "Performance mode" });
    await expect(control).not.toBeChecked();
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await userEvent.keyboard(" ");
    await expect(control).not.toBeChecked();
  },
};
