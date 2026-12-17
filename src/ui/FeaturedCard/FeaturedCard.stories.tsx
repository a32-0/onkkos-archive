import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SAMPLE_ART } from "../stories/art";
import { FeaturedCard } from "./FeaturedCard";

const meta = {
  title: "Cards/FeaturedCard",
  component: FeaturedCard,
  args: {
    eyebrow: "Counting from",
    name: "The Shadowgrapher",
    meta: "Update 42 · Mar 2026",
    art: SAMPLE_ART[2],
    href: "/catch-up/updates?from=resume",
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-7) var(--gutter)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FeaturedCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Chosen: Story = {};

export const Focus: Story = { parameters: { pseudo: { focusVisible: true } } };
