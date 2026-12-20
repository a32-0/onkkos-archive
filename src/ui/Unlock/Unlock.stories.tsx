import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "../Button/Button";
import { Sheet } from "../Sheet/Sheet";
import { UnlockHero } from "./UnlockHero";
import { UnlockRow } from "./UnlockRow";

const ART =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path d="M9 1l8 8-8 8-8-8z"/></svg>',
  );

const meta = {
  title: "Overlays/Unlock",
  component: UnlockHero,
  args: {
    id: "unlock",
    mark: { kind: "icon", icon: "rocket-launch", tone: "gold" },
    state: "Milestone reached",
    name: "Tau completed",
    next: "Fornax and Perita are open to you.",
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "var(--space-8) var(--gutter)", background: "var(--surface-raised)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UnlockHero>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Milestone: Story = {};

export const Place: Story = {
  args: {
    mark: { kind: "place", orb: "#d4502a" },
    state: "New on the Star Chart",
    name: "Mars",
    next: "6 things to master here.",
  },
};

export const Mastered: Story = {
  args: {
    mark: { kind: "game", url: ART },
    state: "Mastered",
    name: "Ember",
    next: "2 Warframes left on Earth.",
  },
};

export const Rank: Story = {
  args: {
    mark: { kind: "rank", seal: "9" },
    state: "New rank",
    name: "Mastery Rank 9",
    next: "Rank 10 is next.",
  },
};

export const Rows: Story = {
  render: () => (
    <>
      <UnlockRow mark={{ kind: "rank", seal: "L1" }} state="New rank" name="Legendary 1" href="#" />
      <UnlockRow mark={{ kind: "place", orb: "#d4502a" }} state="New" name="Mars" href="#" />
      <UnlockRow mark={{ kind: "game", url: ART }} state="Mastered" name="Ember" href="#" />
    </>
  ),
};

export const InASheet: Story = {
  render: (args) => (
    <Sheet open onClose={() => {}} labelledBy={`${args.id}-title`} describedBy={`${args.id}-next`}>
      <UnlockHero {...args} />
      <Button data-first>Go to Fornax</Button>
    </Sheet>
  ),
};
