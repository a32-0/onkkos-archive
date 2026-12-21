export const APP_NEWS = {
  version: "2.5.0",
  notes: [
    {
      title: "New unlocks",
      line: "When your profile is read again, the app tells you what you unlocked.",
    },
    {
      title: "A livelier Star Chart",
      line: "Planets turn, and screens move. Turn it off in Profile.",
    },
    {
      title: "Plan is now Search",
      line: "The same tab, with a name that says what it does.",
    },
  ],
  hasMore: true,
} as const;

export const APP_UPDATED = {
  title: "Archive updated",
  version: (version: string) => `Version ${version}`,
  more: "And more…",
  releaseNotes: "Notes",
  close: "Got it",
} as const;
