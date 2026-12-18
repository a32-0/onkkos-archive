export const APP_NEWS = {
  version: "2.4.0",
  notes: [
    "Play Tau is a new milestone in Plan, with every step to get there.",
    "Catch up now counts the update you pick, and the Star Chart starts from the newest one.",
    "Step by step asks for the right rank with Necraloid, Conclave and Kahl's Garrison.",
  ],
  hasMore: true,
} as const;

export const APP_UPDATED = {
  title: "App updated",
  version: (version: string) => `Version ${version}`,
  more: "And more…",
  releaseNotes: "Release notes",
  close: "Got it",
} as const;
