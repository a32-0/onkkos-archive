const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
] as const;

const TIMES: Readonly<Record<number, string>> = { 2: "twice", 3: "three times" };

export function spelled(value: number): string {
  return WORDS[value] ?? value.toLocaleString("en-US");
}

export function times(value: number): string {
  return TIMES[value] ?? `${value} times`;
}
