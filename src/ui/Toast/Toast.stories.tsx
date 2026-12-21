import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";

import { Button } from "../Button/Button";
import { Sheet } from "../Sheet/Sheet";
import { Toast } from "./Toast";

const meta = {
  title: "Cards/Toast",
  component: Toast,
  args: { onDismiss: () => {} },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: "var(--space-8)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Toast>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Connected: Story = {
  args: { line: "Welcome, 00111000. Your profile is loaded." },
};

export const Updated: Story = {
  args: { line: "Welcome back, 00111000. Your profile is up to date." },
};

function Late({ line, onDismiss }: { line: string | null; onDismiss: () => void }) {
  const [arrived, setArrived] = useState(false);
  return (
    <>
      <Toast line={arrived ? line : null} onDismiss={onDismiss} />
      <Sheet open onClose={() => {}} labelledBy="late-title">
        <h2 id="late-title">Mastery Rank 9</h2>
        <Button data-first onClick={() => setArrived(true)}>
          Read the profile
        </Button>
      </Sheet>
    </>
  );
}

export const BehindASheet: Story = {
  args: { line: "Welcome back, 00111000. Your profile is up to date." },
  render: (args) => <Late {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("dialog:modal")).not.toBeNull());
    canvasElement.querySelector<HTMLElement>("[data-first]")!.click();
    await waitFor(() => expect(canvasElement.querySelector("[popover]")).not.toBeNull());
    const toast = canvasElement.querySelector<HTMLElement>("[popover]")!;
    await expect(toast.matches(":popover-open")).toBe(false);
    await expect(toast.offsetHeight).toBeGreaterThan(0);
  },
};
