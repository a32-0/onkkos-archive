import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AppUpdated } from "./AppUpdated";

const NOTES = [
  { title: "Tau is on the Star Chart", line: "Fornax, Perita and the gear they bring." },
  { title: "Zoom", line: "Everything larger. Choose it in Profile, or press Ctrl + and Ctrl −." },
  { title: "Step by step", line: "More vendors named, and where to find them." },
] as const;

const meta = {
  title: "Cards/AppUpdated",
  component: AppUpdated,
  args: {
    id: "news",
    version: "Version 2.3.0",
    title: "Archive updated",
    notes: NOTES,
    more: "And more…",
    link: {
      label: "Notes",
      href: "https://github.com/a32-0/onkkos-archive/releases/tag/v2.3.0",
    },
    close: "Got it",
    feedback: {
      ask: "Something missing or wrong?",
      label: "Share feedback",
      href: "https://tally.so/r/zEezGa?version=2.3.0",
    },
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
    notes: [{ title: "Window size", line: "It stays the same on screens with different scaling." }],
    more: null,
  },
};
