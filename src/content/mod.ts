import { times } from "./numbers";

function after(on: string): string {
  if (/^(When|While|During)\s/i.test(on)) return on.toLowerCase();
  const what = on.replace(/^On\s+/i, "").toLowerCase();
  return /^[aeiou]/.test(what) ? `after an ${what}` : `after a ${what}`;
}

export const MOD = {
  whatItDoes: "What it does",
  example: "Example",
  without: "Without",
  withIt: "With it",
  pairsWith: "Pairs with",
  makes: "makes",
  squad: "It counts for the whole squad.",
  cooldown: (seconds: number) => `Ready again after ${seconds} s.`,
  trigger: ({
    on,
    seconds,
    stacks,
  }: {
    on: string;
    seconds: number | null;
    stacks: number | null;
  }) =>
    [
      `Only ${after(on)}`,
      seconds !== null ? `lasts ${seconds} s` : null,
      stacks !== null && stacks > 1 ? `${times(stacks)} at most` : null,
    ]
      .filter((part): part is string => part !== null)
      .join(", ") + ".",
} as const;
