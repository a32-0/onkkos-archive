import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { expect, userEvent, within } from "storybook/test";

import { TabBar, type TabBarItem } from "./TabBar";

const tabs = (active: string): TabBarItem[] => [
  { href: "/system", icon: "explore", label: "Star Chart", active: active === "/system" },
  { href: "/catch-up", icon: "hourglass", label: "Catch up", active: active === "/catch-up" },
  { href: "/goals", icon: "search", label: "Search", active: active === "/goals" },
];

const meta = {
  title: "Chrome/TabBar",
  component: TabBar,
  args: { label: "Sections", placement: "bottom", items: tabs("/system") },
} satisfies Meta<typeof TabBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NavigationActive: Story = {};

export const ResumeActive: Story = { args: { items: tabs("/catch-up") } };

export const GoalActive: Story = { args: { items: tabs("/goals") } };

export const Floating: Story = {
  args: { placement: "floating" },
  globals: { viewport: { value: "w1280", isRotated: false } },
};

export const Pressed: Story = {
  render: (args) => (
    <div onClick={(event) => event.preventDefault()}>
      <TabBar {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tab = within(canvasElement).getByRole("link", { name: "Search" });
    await userEvent.click(tab);
    await expect(canvasElement.querySelectorAll("[data-rule]")).toHaveLength(1);
    await expect(tab.querySelector("[data-rule]")).not.toBeNull();
    await expect(tab).not.toHaveAttribute("aria-current");
  },
};
