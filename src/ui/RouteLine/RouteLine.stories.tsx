import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { RouteLine, RouteList } from "./RouteLine";

const meta = {
  title: "Item/RouteLine",
  component: RouteLine,
  args: {
    icon: "assignment",
    title: "Fortuna",
    line: "Bounty, level 10–30",
    odds: "~4 Runs",
    rotation: "Rotation C",
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-7) var(--gutter)" }}>
        <RouteList>
          <Story />
        </RouteList>
      </div>
    ),
  ],
} satisfies Meta<typeof RouteLine>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Odds: Story = {};

export const Plain: Story = {
  args: { icon: "public", title: "Deimos", line: "Any mission", odds: "", rotation: "" },
};

export const Price: Story = {
  args: {
    icon: "storefront",
    title: "Buy it from Marie",
    line: "",
    price: "150 Lyroic Bridge, 150 Ren Hypercore and 150 Ascaris Prime",
    odds: "",
    rotation: "",
  },
};

export const Link: Story = {
  args: {
    icon: "precision-manufacturing",
    title: "Your Foundry",
    line: "Build it from its blueprint",
    odds: "",
    rotation: "",
    href: "/item?name=Adlet+Core",
  },
};

export const List: Story = {
  render: () => (
    <>
      <RouteLine icon="public" title="Deimos" line="Any mission" />
      <RouteLine icon="public" title="Saturn" line="Any mission" />
      <RouteLine
        icon="assignment"
        title="Fortuna"
        line="Bounty, level 10–30"
        odds="~4 Runs"
        rotation="Rotation C"
      />
    </>
  ),
};
