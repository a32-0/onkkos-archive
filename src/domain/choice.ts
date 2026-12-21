export type Choice = "on" | "off";

export function isChoice(value: unknown): value is Choice {
  return value === "on" || value === "off";
}
