export const APP_NEWS = {
  version: "2.7.0",
  notes: [
    {
      title: "Right where you left it",
      line: "The app opens on the page where you closed it.",
    },
    {
      title: "How to get comes first",
      line: "See where an item comes from before its blueprints.",
    },
    {
      title: "Wiki links that help",
      line: "Each step opens the page that explains it.",
    },
  ],
  hasMore: true,
} as const;

export const APP_UPDATED = {
  title: "Archive updated",
  version: (version: string) => `Version ${version}`,
  more: "And more…",
  releaseNotes: "Notes",
  feedback: "Something missing or wrong?",
  shareFeedback: "Share feedback",
  close: "Got it",
} as const;
