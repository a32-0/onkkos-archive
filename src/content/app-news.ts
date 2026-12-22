export const APP_NEWS = {
  version: "2.6.0",
  notes: [
    {
      title: "What each item is",
      line: "A short description under its picture, with a link to the wiki.",
    },
    {
      title: "Clearer How to get",
      line: "Each way to get an item has its own icon, the place first.",
    },
    {
      title: "One icon, one meaning",
      line: "The same icon always means the same thing across the app.",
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
