export const APP_NEWS = {
  version: "2.3.0",
  notes: [
    "Tau is on the Star Chart: Fornax, Perita and the gear they bring.",
    "Zoom makes everything larger. Choose it in Profile, or press Ctrl + and Ctrl −.",
    "Step by step names more vendors, and where to find them.",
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
