import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "../Button/Button";
import { Sheet } from "./Sheet";

const meta = {
  title: "Overlays/Sheet",
  component: Sheet,
  args: {
    open: true,
    onClose: () => {},
    labelledBy: "sheet-title",
    children: (
      <>
        <h2 id="sheet-title">Disconnect?</h2>
        <Button variant="danger">Disconnect</Button>
        <Button variant="secondary">Cancel</Button>
      </>
    ),
  },
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const TallerThanTheWindow: Story = {
  args: {
    children: (
      <>
        <h2 id="sheet-title">Filters</h2>
        {Array.from({ length: 30 }, (_, index) => (
          <Button key={index} variant="secondary">{`Choice ${index + 1}`}</Button>
        ))}
      </>
    ),
  },
};
