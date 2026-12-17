import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AppUpdated } from "./AppUpdated";

const NOTES = [
  "Tau is on the Star Chart: Fornax, Perita and the gear they bring.",
  "Zoom makes everything larger. Choose it in Profile, or press Ctrl + and Ctrl −.",
  "Step by step names more vendors, and where to find them.",
] as const;

const meta = {
  title: "Cards/AppUpdated",
  component: AppUpdated,
  args: {
    id: "news",
    version: "Version 2.3.0",
    title: "App updated",
    notes: NOTES,
    more: "And more…",
    link: {
      label: "Release notes",
      href: "https://github.com/a32-0/onkkos-archive/releases/tag/v2.3.0",
    },
    close: "Got it",
    onClose: () => {},
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-7) var(--gutter)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppUpdated>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ThreeNotesAndMore: Story = {};

export const ThreeNotes: Story = { args: { more: null } };

export const OneNote: Story = {
  args: {
    version: "Version 2.3.1",
    notes: ["The window keeps its size on screens with different scaling."],
    more: null,
  },
};
